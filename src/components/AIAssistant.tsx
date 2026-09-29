import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, Sparkles, Bot, User, Loader2, 
  Key, Settings, ExternalLink, CheckCircle2, AlertCircle, RefreshCw, Trash2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';
import { useData } from '../context/DataContext';
import { useHorsesList } from '../hooks/queries';
import { useAuth } from '../context/AuthContext';
import { 
  callGeminiProxy, 
  CES_KNOWLEDGE_BASE, 
  getStoredGeminiKey, 
  saveGeminiKey, 
  clearGeminiKey, 
  checkGeminiStatus, 
  getSmartClubFallback 
} from '../services/geminiService';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  { label: '💰 Tarifs 2026', query: 'Quels sont vos tarifs pour les cours et les abonnements ?' },
  { label: '⏰ Horaires & Accès', query: 'Quels sont vos horaires d\'ouverture et où êtes-vous situés ?' },
  { label: '🐎 La Cavalerie', query: 'Parlez-moi des chevaux et de la cavalerie du club.' },
  { label: '🏖️ Balades Plage', query: 'Comment se passent les balades à cheval sur la plage de Safi ?' },
  { label: '🏡 Pension Box', query: 'Quelles sont les prestations et le tarif de la pension équestre complète ?' },
  { label: '🏆 Degrés Faris (1-4)', query: 'Comment se déroule le passage des degrés Faris de la FRMSE ?' },
];

export default function AIAssistant() {
  const { t, i18n } = useTranslation();
  const { user, member } = useAuth();
  const { lessons, transactions } = useData();
  const horses = useHorsesList();
  const isRTL = i18n.language === 'ar';
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [configFeedback, setConfigFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [geminiStatus, setGeminiStatus] = useState<{ configured: boolean; source: 'local' | 'server' | 'none'; model: string }>({
    configured: false,
    source: 'none',
    model: 'gemini-flash-lite-latest',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Synchronise le statut de Gemini à l'ouverture ou au chargement
  const refreshStatus = async () => {
    try {
      const status = await checkGeminiStatus();
      setGeminiStatus(status);
      if (status.configured) {
        const stored = getStoredGeminiKey();
        if (stored) setApiKeyInput(stored);
      }
    } catch (e) {
      console.warn("Erreur vérification statut Gemini:", e);
    }
  };

  useEffect(() => {
    refreshStatus();
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Context personnalisé de l'utilisateur connecté
  const userContext = React.useMemo(() => {
    if (!user) return "L'utilisateur visite le site publiquement (non connecté).";
    
    const userLessons = lessons.filter(l => l.riderIds?.includes(user.uid));
    const nextLesson = userLessons
      .filter(l => new Date(l.start) > new Date())
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())[0];

    const riderTransactions = transactions.filter(t => t.memberUid === user.uid);
    const balance = riderTransactions.reduce((acc, curr) => acc + (curr.totalTTC - (curr.amountPaid || 0)), 0);

    return `
CONTEXTE PERSONNEL DU CAVALIER CONNECTÉ :
- Nom : ${member?.displayName || user.displayName || 'Cavalier'}
- Rôles : ${member?.roles?.join(', ') || 'Cavalier'}
- Niveau Galop : Galop ${member?.galop || 0}
- Solde financier : ${balance} MAD ${balance > 0 ? '(Montant restant dû)' : '(Solde à jour)'}
- Prochain cours : ${nextLesson ? `${nextLesson.title} prévu le ${new Date(nextLesson.start).toLocaleString('fr-FR')}` : 'Aucun cours prévu prochainement'}
- Chevaux au box / favoris : ${horses.filter(h => h.ownerId === user.uid).map(h => h.name).join(', ') || 'Aucun cheval en pension privée'}
    `;
  }, [user, member, lessons, horses, transactions]);

  // Enregistrement de la clé API
  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) {
      setConfigFeedback({ type: 'error', text: 'Veuillez saisir une clé API Google Gemini valide.' });
      return;
    }

    setIsConfiguring(true);
    setConfigFeedback(null);

    try {
      const res = await saveGeminiKey(apiKeyInput.trim());
      setConfigFeedback({ type: 'success', text: res.message });
      await refreshStatus();
      setTimeout(() => {
        setShowConfig(false);
      }, 1500);
    } catch (err: any) {
      setConfigFeedback({ 
        type: 'error', 
        text: err.message || 'Clé API Google non valide. Vérifiez votre clé sur Google AI Studio.' 
      });
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleClearApiKey = () => {
    clearGeminiKey();
    setApiKeyInput('');
    setConfigFeedback({ type: 'success', text: 'Clé API locale effacée.' });
    refreshStatus();
  };

  // Envoi d'un message
  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage = textToSend.trim();
    if (!textOverride) setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // 1. Si aucune clé n'est encore configurée, tester le fallback intelligent club
      if (!geminiStatus.configured && !getStoredGeminiKey()) {
        const fallbackAnswer = getSmartClubFallback(userMessage);
        if (fallbackAnswer) {
          setTimeout(() => {
            setMessages(prev => [
              ...prev, 
              { 
                role: 'assistant', 
                content: `${fallbackAnswer}\n\n---\n*💡 Pour poser des questions ouvertes avec notre intelligence artificielle en direct, [cliquez ici](#config-key) pour activer votre clé Google Gemini 2.0 gratuite.*` 
              }
            ]);
            setIsLoading(false);
          }, 400);
          return;
        }

        // Si la question sort des sujets courants sans clé configurée
        setTimeout(() => {
          setMessages(prev => [
            ...prev,
            {
              role: 'assistant',
              content: `Bonjour ! Pour obtenir des réponses en direct adaptées à votre question avec **Google Gemini 2.0**, veuillez renseigner votre clé API Google (gratuite en quelques secondes sur [Google AI Studio](https://aistudio.google.com/apikey)).\n\nCliquez sur le bouton **« ⚙️ Configurer la clé Google »** ci-dessus pour l'activer instantanément.`
            }
          ]);
          setShowConfig(true);
          setIsLoading(false);
        }, 400);
        return;
      }

      // 2. Appel direct à Google Gemini
      const contents = [
        ...messages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        { role: 'user', parts: [{ text: userMessage }] }
      ];

      const systemInstruction = `Vous êtes le "Guide Équestre Intelligent" officiel du Centre Équestre de Safi (CES).
Votre rôle est de fournir des réponses chaleureuses, exactes, logiques et très professionnelles aux cavaliers, propriétaires et visiteurs.

${CES_KNOWLEDGE_BASE}

${userContext}

CONSIGNES STRICTES :
1. Fondez toujours vos réponses sur les informations officielles du club (tarifs exacts en MAD, horaires réels, installations, chevaux).
2. Utilisez une typographie soignée en Markdown (listes claires, éléments en gras, ton courtois et passionné).
3. Si la question concerne l'utilisateur (ses cours, son solde, ses chevaux), servez-vous du CONTEXTE PERSONNEL.
4. Répondez dans la langue de l'utilisateur (${i18n.language}).
5. RÈGLE OFFICIELLE MAROC (FRMSE) : Les diplômes fédéraux marocains sont les **Faris** (du **Faris 1 au Faris 4**). Le Faris le plus élevé est strictement le **Faris 4**. Il n'existe pas de Faris 5, 6 ou 7.`;

      const aiText = await callGeminiProxy(contents, systemInstruction, 'gemini-flash-lite-latest');
      setMessages(prev => [...prev, { role: 'assistant', content: aiText || t('aiNoResponse') }]);
    } catch (error: any) {
      console.error("AI Error:", error);
      // Tentative de fallback local si erreur réseau / quota
      const fallbackAnswer = getSmartClubFallback(userMessage);
      if (fallbackAnswer) {
        setMessages(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: `${fallbackAnswer}\n\n*(Note : Réponse fournie depuis notre base locale suite à un délai de l'API Google)*` 
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: `Désolé, une difficulté technique est survenue avec l'API Google Gemini : ${error.message || 'Erreur inconnue'}.\n\nVérifiez votre clé API dans la configuration en haut à droite.` 
          }
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Bouton Flottant Principal */}
      <motion.button
        id="ces-ai-assistant-toggle"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Ouvrir le Guide Équestre Intelligent"
        className="fixed bottom-8 right-8 z-[70] w-16 h-16 rounded-full bg-olive text-gold shadow-2xl flex items-center justify-center border-2 border-gold/30 hover:border-gold transition-colors overflow-hidden group cursor-pointer"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X className="w-8 h-8 text-cream" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              className="relative"
            >
              <MessageSquare className="w-8 h-8 text-gold group-hover:scale-110 transition-transform" />
              <motion.div 
                animate={{ scale: [1, 1.3, 1] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className={cn(
                  "absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-olive",
                  geminiStatus.configured ? "bg-emerald-400" : "bg-amber-400"
                )}
                title={geminiStatus.configured ? "Google Gemini 2.0 Actif" : "Clé Google à configurer"}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Fenêtre de Discussion */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            dir={isRTL ? "rtl" : "ltr"}
            className={cn(
              "fixed bottom-28 z-[70] w-[440px] max-w-[94vw] h-[640px] max-h-[80vh] bg-white/98 backdrop-blur-2xl rounded-[32px] shadow-2xl shadow-olive/30 border border-olive/15 flex flex-col overflow-hidden",
              isRTL ? "left-6" : "right-6"
            )}
          >
            {/* Entête Équestre */}
            <div className="bg-gradient-to-r from-olive to-[#2c3e2d] p-5 text-white flex items-center justify-between shadow-md relative">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gold/20 border border-gold/40 flex items-center justify-center text-gold shadow-inner">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-cream text-lg font-serif italic font-semibold leading-tight flex items-center gap-2">
                    {t('aiSystemName') || "Guide Équestre"}
                    <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/30">
                      CES IA
                    </span>
                  </h3>
                  <button 
                    onClick={() => setShowConfig(!showConfig)}
                    className="flex items-center gap-1.5 text-[11px] text-cream/80 hover:text-gold transition-colors mt-0.5 text-left cursor-pointer group"
                  >
                    <span className={cn(
                      "w-2 h-2 rounded-full inline-block",
                      geminiStatus.configured ? "bg-emerald-400" : "bg-amber-400"
                    )} />
                    <span className="group-hover:underline">
                      {geminiStatus.configured ? "Google Gemini 2.0 Actif" : "Configurer la clé Google"}
                    </span>
                    <Settings className="w-3 h-3 ml-0.5 opacity-60 group-hover:opacity-100" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    onClick={() => setMessages([])}
                    title="Effacer la conversation"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-cream/60 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-cream/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Panneau Déroulant : Configuration de la Clé Google Gemini */}
            <AnimatePresence>
              {showConfig && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-stone-50 border-b border-olive/10 overflow-hidden"
                >
                  <div className="p-4 space-y-3 text-xs text-olive/80">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 font-semibold text-olive text-sm">
                        <Key className="w-4 h-4 text-gold" />
                        <span>Clé API Google Gemini</span>
                      </div>
                      <a 
                        href="https://aistudio.google.com/apikey" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-gold hover:underline font-medium"
                      >
                        <span>Obtenir une clé gratuite</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <p className="text-[11px] leading-relaxed text-stone-600">
                      Renseignez votre clé Google AI Studio (commençant par <code>AIzaSy...</code>) pour des réponses équestres intelligentes en temps réel.
                    </p>

                    <div className="space-y-2">
                      <div className="relative">
                        <input
                          type="password"
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder="Collez votre clé Google Gemini ici..."
                          className="w-full px-3 py-2 text-xs bg-white rounded-xl border border-stone-300 focus:border-gold focus:outline-none pr-16 shadow-inner font-mono"
                        />
                        {apiKeyInput && (
                          <button
                            type="button"
                            onClick={() => setApiKeyInput('')}
                            className="absolute right-2 top-2 text-stone-400 hover:text-stone-600 text-[10px]"
                          >
                            Effacer
                          </button>
                        )}
                      </div>

                      {configFeedback && (
                        <div className={cn(
                          "p-2.5 rounded-xl text-[11px] flex items-center gap-2",
                          configFeedback.type === 'success' 
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
                            : "bg-red-50 text-red-800 border border-red-200"
                        )}>
                          {configFeedback.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                          )}
                          <span className="leading-tight">{configFeedback.text}</span>
                        </div>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={handleSaveApiKey}
                          disabled={isConfiguring || !apiKeyInput.trim()}
                          className="flex-1 py-2 px-3 bg-olive hover:bg-olive/90 text-gold rounded-xl font-medium flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer shadow-sm text-xs"
                        >
                          {isConfiguring ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Vérification...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Tester & Activer</span>
                            </>
                          )}
                        </button>
                        {geminiStatus.configured && (
                          <button
                            onClick={handleClearApiKey}
                            title="Supprimer la clé enregistrée"
                            className="p-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Corps de Discussion (Messages) */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 scroll-smooth bg-cream/30">
              {messages.length === 0 && (
                <div className="space-y-4 my-2">
                  <div className="p-4 rounded-3xl bg-white border border-olive/10 shadow-sm space-y-2">
                    <div className="flex items-center gap-2 text-olive font-serif italic font-semibold text-base">
                      <Sparkles className="w-4 h-4 text-gold" />
                      <span>Bienvenue au Centre Équestre de Safi</span>
                    </div>
                    <p className="text-xs text-olive/70 leading-relaxed">
                      Je suis votre assistant équestre intelligent. Posez-moi vos questions sur nos cours, nos tarifs, les infrastructures, nos chevaux, ou vos réservations !
                    </p>
                  </div>

                  {/* Suggestions Rapides */}
                  <div>
                    <span className="text-[11px] font-bold text-olive/50 uppercase tracking-wider block mb-2 px-1">
                      Questions fréquentes
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {SUGGESTIONS.map((sug, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(sug.query)}
                          className="text-left p-2.5 bg-white hover:bg-gold/10 hover:border-gold/40 border border-stone-200 rounded-2xl text-xs text-olive transition-all shadow-xs cursor-pointer flex flex-col justify-between group"
                        >
                          <span className="font-semibold text-[11px] group-hover:text-gold transition-colors">
                            {sug.label}
                          </span>
                          <span className="text-[10px] text-stone-500 line-clamp-1 mt-0.5">
                            {sug.query}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Historique des Messages */}
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={cn(
                    "flex gap-2.5 max-w-[90%]",
                    msg.role === 'user' 
                      ? (isRTL ? "mr-auto flex-row-reverse" : "ml-auto flex-row-reverse") 
                      : (isRTL ? "ml-auto" : "mr-auto")
                  )}
                >
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 shadow-xs mt-1",
                    msg.role === 'user' ? "bg-gold text-white" : "bg-olive text-gold"
                  )}>
                    {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div className={cn(
                    "p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-gold text-white rounded-tr-none font-medium" 
                      : "bg-white text-olive rounded-tl-none border border-olive/10"
                  )}>
                    <Markdown components={{
                      p: ({children}) => <p className="m-0 mb-1.5 last:mb-0">{children}</p>,
                      h1: ({children}) => <h4 className="font-serif font-bold text-sm mb-1 mt-2 text-olive">{children}</h4>,
                      h2: ({children}) => <h4 className="font-serif font-bold text-sm mb-1 mt-2 text-olive">{children}</h4>,
                      h3: ({children}) => <h5 className="font-serif font-bold text-xs mb-1 mt-1.5 text-olive">{children}</h5>,
                      ul: ({children}) => <ul className="m-0 mb-1.5 list-disc pl-4 space-y-0.5">{children}</ul>,
                      ol: ({children}) => <ol className="m-0 mb-1.5 list-decimal pl-4 space-y-0.5">{children}</ol>,
                      li: ({children}) => <li className="m-0">{children}</li>,
                      strong: ({children}) => <strong className="font-bold text-olive">{children}</strong>,
                      blockquote: ({children}) => <blockquote className="border-l-2 border-gold pl-2.5 italic my-1.5 text-stone-600">{children}</blockquote>,
                      a: ({href, children}) => {
                        if (href === '#config-key') {
                          return (
                            <button
                              onClick={() => setShowConfig(true)}
                              className="inline-flex items-center gap-1 text-gold font-bold underline hover:text-olive transition-colors cursor-pointer"
                            >
                              {children}
                            </button>
                          );
                        }
                        return (
                          <a href={href} target="_blank" rel="noopener noreferrer" className="text-gold font-semibold underline hover:text-olive">
                            {children}
                          </a>
                        );
                      }
                    }}>
                      {msg.content}
                    </Markdown>
                  </div>
                </motion.div>
              ))}

              {/* Indicateur de Chargement */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2.5 items-center mr-auto"
                >
                  <div className="w-7 h-7 rounded-full bg-olive text-gold flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white border border-olive/10 px-4 py-2.5 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-gold animate-spin" />
                    <span className="text-xs text-olive/70 italic font-serif">Le guide réfléchit avec Gemini...</span>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Pied de Page : Champ de Saisie */}
            <div className="p-3.5 border-t border-olive/10 bg-white">
              <div className="relative flex items-center gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={1}
                  placeholder={t('aiPlaceholder') || "Posez votre question sur les cours, tarifs..."}
                  className={cn(
                    "w-full bg-stone-50 hover:bg-white focus:bg-white rounded-2xl py-3 text-xs text-olive placeholder:text-stone-400 border border-stone-200 focus:border-gold focus:outline-none transition-all resize-none shadow-inner",
                    isRTL ? "pr-4 pl-12" : "pl-4 pr-12"
                  )}
                />
                <button
                  id="ces-ai-send-button"
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !input.trim()}
                  aria-label="Envoyer le message"
                  className={cn(
                    "absolute w-8 h-8 rounded-xl bg-gold hover:bg-olive text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:hover:bg-gold cursor-pointer shadow-sm",
                    isRTL ? "left-2" : "right-2"
                  )}
                >
                  <Send className={cn("w-4 h-4", isRTL && "scale-x-[-1]")} />
                </button>
              </div>

              <div className="flex items-center justify-between text-[10px] text-stone-400 mt-2 px-1">
                <span>Alimenté par Google Gemini 2.0</span>
                <button 
                  onClick={() => setShowConfig(!showConfig)}
                  className="hover:text-gold transition-colors underline cursor-pointer"
                >
                  {geminiStatus.configured ? "Paramètres Clé API" : "Activer la Clé Google"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
