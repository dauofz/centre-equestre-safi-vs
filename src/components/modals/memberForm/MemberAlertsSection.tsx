import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';

interface AlertsSectionProps {
  formData: any;
  onChange: (data: any) => void;
}

export const MemberAlertsSection: React.FC<AlertsSectionProps> = ({ formData, onChange }) => {
  const { t } = useTranslation();

  const alertItems = [
    { id: 'prochainesSeances', label: t('modals.prochainesSeances') || "Prochaines Séances" },
    { id: 'reservationsAttente', label: t('modals.reservationsAttente') || "Réservations en attente" },
    { id: 'impayesCritiques', label: t('modals.impayesCritiques') || "Impayés critiques" },
    { id: 'stocksBas', label: t('modals.stocksBas') || "Stocks bas (Boutique)" },
    { id: 'equidesIndisponibles', label: t('modals.equidesIndisponibles') || "Équidés indisponibles" },
  ];

  return (
    <motion.div
      key="alerts"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="space-y-8"
    >
      <div className="p-6 bg-rose-50 rounded-[32px] border border-rose-100 space-y-6">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6 text-rose-500" />
          <h5 className="text-lg font-serif italic text-rose-700">{t('modals.alertesConfidentielles') || "Alertes Confidentielles"}</h5>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {alertItems.map(item => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
              <span className="text-sm font-bold text-olive">{item.label}</span>
              <div className="w-10 h-5 bg-rose-500 rounded-full relative px-1 flex items-center">
                <div className="w-3 h-3 bg-white rounded-full translate-x-5"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
