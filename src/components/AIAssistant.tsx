import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, Bot, User, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';
import { useNotifications } from '../context/NotificationContext';
import { useData } from '../context/DataContext';
import { useHorsesList } from '../hooks/queries';
import { useAuth } from '../context/AuthContext';

async function callGeminiProxy(contents: any[], systemInstruction?: string): Promise<string> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents, systemInstruction, model: 'gemini-2.0-flash' }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return data.text || '';
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAssistant() {
  const { t, i18n } = useTranslation();
  const { user, member } = useAuth();
  const { lessons, vitrineConfig, transactions } = useData();
  const horses = useHorsesList();
  const isRTL = i18n.language === 'ar';
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Prepare context for AI
  const userContext = React.useMemo(() => {
    if (!user) return "L'utilisateur n'est pas connecté.";
    
    const userLessons = lessons.filter(l => l.riderIds?.includes(user.uid));
    const nextLesson = userLessons
      .filter(l => new Date(l.start) > new Date())
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())[0];

    const riderTransactions = transactions.filter(t => t.memberUid === user.uid);
    const balance = riderTransactions.reduce((acc, curr) => acc + (curr.totalTTC - (curr.amountPaid || 0)), 0);

    return `
      CONTEXTE UTILISATEUR :
      - Nom : ${member?.displayName || user.displayName || 'Inconnu'}
      - Rôles : ${member?.roles?.join(', ') || 'Cavalier'}
      - Niveau Galop : ${member?.galop || 0}
      - Solde financier : ${balance} MAD ${balance > 0 ? '(Attention: montant dû)' : '(A jour)'}
      - Prochain cours : ${nextLesson ? `${nextLesson.title} le ${new Date(nextLesson.start).toLocaleString()}` : 'Aucun cours prévu'}
      - Ses chevaux favoris/pension : ${horses.filter(h => h.ownerId === user.uid).map(h => h.name).join(', ') || 'Aucun'}
      - Documents : Certificat médical expiré (le cas échéant).
    `;
  }, [user, member, lessons, horses, transactions]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const contents = [
        ...messages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        { role: 'user', parts: [{ text: userMessage }] }
      ];

      const systemInstruction = `Vous êtes le "Guide Équestre Intelligent" du Centre Équestre de Safi (CES). 
        Votre ton est professionnel, accueillant et passionné.
        
        ${userContext}

        MISSIONS :
        - Aider l'utilisateur avec ses questions personnelles sur ses cours ou son compte en utilisant le CONTEXTE fourni.
        - Donner des conseils techniques sur l'équitation.
        - Orienter vers les tarifs ou le planning si nécessaire.
        
        RÉPONSE : Répondez toujours dans la langue de l'utilisateur (${i18n.language}). Soyez concis mais chaleureux.`;

      const aiText = await callGeminiProxy(contents, systemInstruction);
      setMessages(prev => [...prev, { role: 'assistant', content: aiText || t('aiNoResponse') }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: t('aiError') }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 z-[70] w-16 h-16 rounded-full bg-olive text-gold shadow-2xl flex items-center justify-center border border-white/20 overflow-hidden group"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X className="w-8 h-8" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              className="relative"
            >
              <MessageSquare className="w-8 h-8" />
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -top-1 -right-1 w-3 h-3 bg-gold rounded-full border-2 border-olive" 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            dir={isRTL ? "rtl" : "ltr"}
            className={cn(
              "fixed bottom-28 z-[70] w-[400px] max-w-[90vw] h-[600px] max-h-[70vh] bg-white/95 backdrop-blur-2xl rounded-[40px] shadow-2xl shadow-olive/20 border border-olive/10 flex flex-col overflow-hidden",
              isRTL ? "left-8" : "right-8"
            )}
          >
            {/* Header */}
            <div className="bg-olive p-8 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gold/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-gold" />
              </div>
              <div className="flex-1">
                <h3 className="text-cream text-lg font-serif italic leading-none">{t('aiSystemName')}</h3>
                <p className="text-[10px] text-cream/40 uppercase tracking-widest font-black mt-1">{t('aiSystemDesc')}</p>
              </div>
              {isLoading && (
                <Loader2 className="w-5 h-5 text-gold animate-spin" />
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, x: msg.role === 'user' ? (isRTL ? -20 : 20) : (isRTL ? 20 : -20) }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i}
                  className={cn(
                    "flex gap-3 max-w-[85%]",
                    msg.role === 'user' ? (isRTL ? "mr-auto flex-row-reverse" : "ml-auto flex-row-reverse") : (isRTL ? "ml-auto" : "mr-auto")
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                    msg.role === 'user' ? "bg-gold/10 text-gold" : "bg-olive/10 text-olive"
                  )}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-3xl text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? (isRTL ? "bg-gold text-white rounded-tl-none text-right" : "bg-gold text-white rounded-tr-none text-left") 
                      : (isRTL ? "bg-olive/5 text-olive rounded-tr-none border border-olive/5 text-right" : "bg-olive/5 text-olive rounded-tl-none border border-olive/5 text-left")
                  )}>
                    <Markdown components={{
                      p: ({children}) => <p className="m-0 mb-2 last:mb-0">{children}</p>,
                      ul: ({children}) => <ul className="m-0 mb-2 list-disc pl-4">{children}</ul>,
                      ol: ({children}) => <ol className="m-0 mb-2 list-decimal pl-4">{children}</ol>,
                      li: ({children}) => <li className="m-0 mb-0.5">{children}</li>,
                      strong: ({children}) => <strong className="font-bold">{children}</strong>,
                    }}>
                      {msg.content}
                    </Markdown>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Footer / Input */}
            <div className="p-6 border-t border-olive/5 bg-cream/50">
              <div className="relative flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={Math.min(4, input.split('\n').length || 1)}
                  placeholder={t('aiPlaceholder')}
                  className={cn(
                    "w-full bg-white rounded-2xl py-4 text-sm text-olive placeholder:text-olive/30 border-none shadow-inner resize-none overflow-y-auto no-scrollbar",
                    isRTL ? "pr-6 pl-14" : "pl-6 pr-14"
                  )}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isLoading || !input.trim()}
                  className={cn(
                    "absolute bottom-2 w-10 h-10 rounded-xl bg-gold text-white flex items-center justify-center hover:bg-olive transition-colors disabled:opacity-50 z-10",
                    isRTL ? "left-2" : "right-2"
                  )}
                >
                  <Send className={cn("w-5 h-5", isRTL && "scale-x-[-1]")} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
