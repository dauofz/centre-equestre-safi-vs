import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MotionLazy } from '../ui/MotionLazy';
import { Icon } from '../ui/Icon';
import { doc, setDoc } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { db } from '../../lib/firebase';
import { LANGUAGES } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { LanguageToggleRow, MaintenanceCard } from './settings';
import { ThemeSettings } from './settings/ThemeSettings';
import type { LanguageConfig } from './settings/types';
import { seedHorses } from '../../seeders/horseSeeder';
import { runFullSeeder } from '../../seeders/fullSeeder';
// Notification functions received as props from AdminPanel
interface NotificationCallbacks {
  showNotification: (options: { message: string; type?: 'success' | 'error' | 'info'; duration?: number }) => void;
  showConfirm: (options: {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
    onCancel?: () => void;
  }) => void;
}

const DEFAULT_CONFIG: LanguageConfig = {
  fr: { panel: true, vitrine: true, nameFr: 'Français', nameEn: 'French' },
  en: { panel: false, vitrine: false, nameFr: 'Anglais', nameEn: 'English' },
  ar: { panel: false, vitrine: false, nameFr: 'Arabe', nameEn: 'Arabic' },
  es: { panel: false, vitrine: false, nameFr: 'Espagnol', nameEn: 'Spanish' },
  de: { panel: false, vitrine: false, nameFr: 'Allemand', nameEn: 'German' },
  it: { panel: false, vitrine: false, nameFr: 'Italien', nameEn: 'Italian' },
};

export const LanguageSettings: React.FC<NotificationCallbacks> = ({ showNotification, showConfirm }) => {
  const { t, i18n } = useTranslation();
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
      showNotification({ message: t('admin:horsesSynced') });
    } catch (err: any) {
      showNotification({ message: `${t('admin:error')}: ${err.message}`, type: 'error' });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleFullSeed = async () => {
    showConfirm({
      title: t('admin:resetData'),
      message: t('admin:resetConfirmMessage'),
      confirmLabel: t('admin:yesDeleteAll'),
      cancelLabel: t('admin:noAddOnly'),
      type: 'warning',
      onConfirm: async () => {
        setIsSeeding(true);
        try {
          await runFullSeeder(true);
          showNotification({ message: t('admin:dbCleanedSeeded'), type: 'success' });
        } catch (err: any) {
          showNotification({ message: `${t('admin:error')}: ${err.message}`, type: 'error' });
        } finally {
          setIsSeeding(false);
        }
      },
      onCancel: async () => {
        setIsSeeding(true);
        try {
          await runFullSeeder(false);
          showNotification({ message: t('admin:dataAddedSuccess'), type: 'success' });
        } catch (err: any) {
          showNotification({ message: `${t('admin:error')}: ${err.message}`, type: 'error' });
        } finally {
          setIsSeeding(false);
        }
      }
    });
  };

  const { data: remoteConfig, isLoading } = useQuery({
    queryKey: ['settings', 'languages'],
  });

  useEffect(() => {
    if (isLoading) return;
    if (remoteConfig) {
      // Retirer le champ 'id' ajouté par le queryFn par défaut
      const { id: _id, ...cleanConfig } = remoteConfig as any;
      setConfig(cleanConfig as LanguageConfig);
      setLoading(false);
    } else if (remoteConfig === null) {
      // Le document n'existe pas — le créer avec les valeurs par défaut
      setDoc(doc(db, 'settings', 'languages'), DEFAULT_CONFIG)
        .catch((err: any) => {
          console.error('Permission error:', err);
          setError(err.message === 'Missing or insufficient permissions.'
            ? t('admin:permissionError')
            : err.message
          );
        })
        .finally(() => setLoading(false));
    }
  }, [isLoading, remoteConfig]);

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
        ? t('admin:actionRefused')
        : err.message
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <MotionLazy component="motion.div"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="min-h-[calc(100vh-4rem)] pb-8"
      >
        <div className="space-y-6">
          <div className="text-center py-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <Icon name="Loader2" className="w-6 h-6 animate-spin" />
              </div>
            </div>
            <p className="text-lg font-serif italic text-olive">{t('admin:loading')}</p>
          </div>
        </div>
      </MotionLazy>
    );
  }

  return (
    <MotionLazy component="motion.div" 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      {/* Theme Settings */}
      <ThemeSettings />

      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
            <Icon name="Globe" className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-serif italic text-olive">{t('language_management')}</h3>
            <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 mt-1">
              {t('admin:langDistinction')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 mb-10">
          {Object.entries(config).map(([code, data]) => {
            const displayName = i18n.language === 'en' ? data.nameEn : data.nameFr;
            return (
              <LanguageToggleRow
                key={code}
                code={code}
                data={data}
                displayName={displayName}
                saving={saving}
                onToggle={handleToggle}
              />
            );
          })}
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-500 text-xs font-bold flex items-center gap-3 mb-6 animate-shake">
            <Icon name="AlertTriangle" className="w-5 h-5 flex-shrink-0" />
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
              <Icon name="Loader2" className="w-4 h-4 animate-spin mr-2" />
            ) : success ? (
              <Icon name="Check" className="w-4 h-4 mr-2" />
            ) : (
              <Icon name="Save" className="w-4 h-4 mr-2" />
            )}
            {saving ? t('saving') : success ? t('publishedSuccessfully') : t('save')}
          </Button>
        </div>
      </div>

      {/* Maintenance Section */}
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-500">
            <Icon name="Database" className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-serif italic text-olive">{t('admin:maintenanceAndSimulation')}</h3>
            <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 mt-1">
              {t('admin:databaseTools')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MaintenanceCard
            icon={<Icon name="RefreshCcw" className={cn("w-5 h-5 text-gold", isSeeding && "animate-spin")} />}
            title={t('admin:syncCavalry')}
            description={t('admin:syncDescription')}
            buttonLabel={isSeeding ? (
              <span className="flex items-center gap-2">
                <Icon name="Loader2" className="w-3 h-3 animate-spin" /> {t('admin:operation')}
              </span>
            ) : t('admin:syncHorses')}
            onClick={handleSeedHorses}
            disabled={isSeeding}
          />
          <MaintenanceCard
            icon={<Icon name="Zap" className="w-5 h-5" />}
            title={t('admin:dataSimulator')}
            description={t('admin:simulatorDescription')}
            buttonLabel={isSeeding ? (
              <span className="flex items-center gap-2">
                <Icon name="Loader2" className="w-3 h-3 animate-spin" /> {t('admin:simulating')}
              </span>
            ) : t('admin:launchSimulation')}
            onClick={handleFullSeed}
            disabled={isSeeding}
            variant="gold"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6 text-olive/30 text-[8px] font-black uppercase tracking-widest leading-relaxed px-8 text-center md:text-left">
        <p className="flex items-center gap-2">
          <Icon name="Info" className="w-2 h-2" />
          {t('lang_note_fr')}
        </p>
        <div className="hidden md:block w-px h-3 bg-olive/10" />
        <p>{t('admin:changesSyncedRealTime')}</p>
      </div>
    </MotionLazy>
  );
};
