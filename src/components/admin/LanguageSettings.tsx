import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Globe, Save, Loader2, Check, AlertTriangle, Info } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { LANGUAGES } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface LanguageConfig {
  [key: string]: {
    panel: boolean;
    vitrine: boolean;
    nameFr: string;
    nameEn: string;
  };
}

const DEFAULT_CONFIG: LanguageConfig = {
  fr: { panel: true, vitrine: true, nameFr: 'Français', nameEn: 'French' },
  en: { panel: false, vitrine: false, nameFr: 'Anglais', nameEn: 'English' },
  ar: { panel: false, vitrine: false, nameFr: 'Arabe', nameEn: 'Arabic' },
  es: { panel: false, vitrine: false, nameFr: 'Espagnol', nameEn: 'Spanish' },
  de: { panel: false, vitrine: false, nameFr: 'Allemand', nameEn: 'German' },
  it: { panel: false, vitrine: false, nameFr: 'Italien', nameEn: 'Italian' },
};

import { seedHorses } from '../../seeders/horseSeeder';
import { runFullSeeder } from '../../seeders/fullSeeder';
import { useNotifications } from '../../context/NotificationContext';
import { Database, Zap, RefreshCcw } from 'lucide-react';

export const LanguageSettings: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const [config, setConfig] = useState<LanguageConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedHorses = async () => {
    setIsSeeding(true);
    try {
      await seedHorses();
      showNotification({ message: 'Base chevaux synchronisée' });
    } catch (err: any) {
      showNotification({ message: `Erreur: ${err.message}`, type: 'error' });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleFullSeed = async () => {
    showConfirm({
      title: 'Réinitialisation des données',
      message: 'Souhaitez-vous supprimer TOUTES les données existantes avant de générer le nouveau jeu de données réaliste ?',
      confirmLabel: 'Oui, tout effacer',
      cancelLabel: 'Non, ajouter seulement',
      type: 'warning',
      onConfirm: async () => {
        setIsSeeding(true);
        try {
          await runFullSeeder(true);
          showNotification({ message: 'Base de données nettoyée et simulée avec succès', type: 'success' });
        } catch (err: any) {
          showNotification({ message: `Erreur: ${err.message}`, type: 'error' });
        } finally {
          setIsSeeding(false);
        }
      },
      onCancel: async () => {
        setIsSeeding(true);
        try {
          await runFullSeeder(false);
          showNotification({ message: 'Données ajoutées avec succès', type: 'success' });
        } catch (err: any) {
          showNotification({ message: `Erreur: ${err.message}`, type: 'error' });
        } finally {
          setIsSeeding(false);
        }
      }
    });
  };

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const docRef = doc(db, 'settings', 'languages');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setConfig(docSnap.data() as LanguageConfig);
        } else {
          await setDoc(docRef, DEFAULT_CONFIG);
        }
      } catch (err: any) {
        console.error('Permission error:', err);
        setError(err.message === 'Missing or insufficient permissions.' 
          ? "Erreur de permissions : Vous devez être Super Admin pour modifier ces réglages."
          : err.message
        );
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleToggle = (code: string, type: 'panel' | 'vitrine') => {
    if (code === 'fr' && type === 'panel') return; // Verrouillage Panel FR
    setConfig(prev => ({
      ...prev,
      [code]: {
        ...prev[code],
        [type]: !prev[code]?.[type]
      }
    }));
    setSuccess(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await setDoc(doc(db, 'settings', 'languages'), config);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message === 'Missing or insufficient permissions.' 
        ? "Action refusée : Permissions Firestore insuffisantes."
        : err.message
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-serif italic text-olive">{t('language_management')}</h3>
            <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 mt-1">
              Distinguez les langues pour le personnel 👨💼 et les clients 🌐
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 mb-10">
          {Object.entries(config).map(([code, unknownData]) => {
            const data = unknownData as { panel: boolean; vitrine: boolean; nameFr: string; nameEn: string };
            const displayName = i18n.language === 'en' ? data.nameEn : data.nameFr;

            return (
              <div 
                key={code}
                className={cn(
                  "p-6 rounded-[32px] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6",
                  (data.panel || data.vitrine) ? "bg-white border-gold/20 shadow-sm" : "bg-olive/[0.02] border-olive/5 opacity-60"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="px-3 py-1 rounded-lg bg-olive/5 text-xs font-black text-olive uppercase tracking-widest">
                    {code}
                  </div>
                  <span className="font-bold text-olive">{displayName}</span>
                </div>

                <div className="flex items-center gap-8">
                  {/* Panel Toggle */}
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase text-olive/40">👨💼 Staff</span>
                    <button
                      onClick={() => handleToggle(code, 'panel')}
                      disabled={saving || (code === 'fr')}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        data.panel ? "bg-emerald-500" : "bg-olive/10",
                        (code === 'fr' || saving) && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                        data.panel ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>

                  {/* Vitrine Toggle */}
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase text-olive/40">🌐 Client</span>
                    <button
                      onClick={() => handleToggle(code, 'vitrine')}
                      disabled={saving}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        data.vitrine ? "bg-gold" : "bg-olive/10",
                        saving && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                        data.vitrine ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-500 text-xs font-bold flex items-center gap-3 mb-6 animate-shake">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="rounded-full px-12 py-6 text-xs uppercase tracking-widest min-w-[220px]"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : success ? (
              <Check className="w-4 h-4 mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {saving ? t('saving') : success ? t('publishedSuccessfully') : t('save')}
          </Button>
        </div>
      </div>

      {/* Maintenance Section */}
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-500">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-serif italic text-olive">Maintenance & Simulation</h3>
            <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 mt-1">
              Outils de gestion de la base de données ⚡
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-white border border-stone-100 rounded-[32px] space-y-6 shadow-sm hover:border-gold/20 transition-all">
            <div className="flex items-center gap-3">
              <RefreshCcw className={cn("w-5 h-5 text-gold", isSeeding && "animate-spin")} />
              <h4 className="text-sm font-bold text-olive">Synchronisation Cavalerie</h4>
            </div>
            <p className="text-[11px] text-olive/60 leading-relaxed">
              Vérifie et injecte les chevaux de base si la collection est vide. Utile lors du premier démarrage.
            </p>
            <Button 
              variant="outline" 
              onClick={handleSeedHorses} 
              disabled={isSeeding}
              className="w-full text-[10px] uppercase font-black"
            >
              {isSeeding ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" /> Opération...
                </span>
              ) : 'Synchroniser les chevaux'}
            </Button>
          </div>

          <div className="p-8 bg-gold/5 border border-gold/10 rounded-[32px] space-y-6 shadow-sm hover:border-gold/30 transition-all">
            <div className="flex items-center gap-3 text-gold">
              <Zap className="w-5 h-5" />
              <h4 className="text-sm font-bold text-olive">Simulateur de Données</h4>
            </div>
            <p className="text-[11px] text-olive/60 leading-relaxed">
              Injecte un jeu complet de données fictives (Membres, Transactions, Planning) pour tester l'application.
            </p>
            <Button 
              onClick={handleFullSeed} 
              disabled={isSeeding}
              className="w-full text-[10px] uppercase font-black bg-gold hover:bg-gold/90 shadow-lg shadow-gold/20"
            >
              {isSeeding ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" /> Simulation...
                </span>
              ) : 'Lancer la simulation complète'}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6 text-olive/30 text-[8px] font-black uppercase tracking-widest leading-relaxed px-8 text-center md:text-left">
        <p className="flex items-center gap-2">
          <Info className="w-2 h-2" />
          {t('lang_note_fr')}
        </p>
        <div className="hidden md:block w-px h-3 bg-olive/10" />
        <p>Les modifications sont synchronisées en temps réel.</p>
      </div>
    </motion.div>
  );
};
