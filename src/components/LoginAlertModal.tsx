import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, 
  X, 
  ChevronRight, 
  DollarSign, 
  Package, 
  Activity,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './ui/Button';

interface AlertAction {
  label: string;
  onClick: (e: React.MouseEvent) => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface AlertItem {
  id: string;
  type: 'unpaid' | 'stock' | 'health' | 'absence' | 'finance';
  title: string;
  description: string;
  path: string;
  data?: Record<string, string>;
  actions?: AlertAction[];
}

interface LoginAlertModalProps {
  alerts: AlertItem[];
  isOpen: boolean;
  onClose: () => void;
  onRedirect: (path: string) => void;
}

export default function LoginAlertModal({ alerts, isOpen, onClose, onRedirect }: LoginAlertModalProps) {
  const { t } = useTranslation();

  if (!isOpen || alerts.length === 0) return null;

  const iconMap = {
    unpaid: DollarSign,
    stock: Package,
    health: Activity,
    absence: Calendar,
    finance: TrendingUp
  };

  const colorMap = {
    unpaid: 'text-amber-600 bg-amber-50',
    stock: 'text-rose-600 bg-rose-50',
    health: 'text-rose-700 bg-rose-100',
    absence: 'text-blue-600 bg-blue-50',
    finance: 'text-emerald-600 bg-emerald-50'
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-olive/40 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-cream w-full max-w-3xl rounded-[40px] shadow-2xl border border-white/50 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-olive p-8 text-cream flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-serif italic">{t('alertsDashboard')}</h3>
              <p className="text-[10px] uppercase tracking-[0.2em] font-black opacity-60">
                {t('pointsOfAttention', { count: alerts.length })}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* List */}
          <div className="p-8 max-h-[65vh] overflow-y-auto custom-scrollbar bg-sand/10">
            <div className="flex flex-col gap-6">
              {alerts.map((alert) => {
                const Icon = iconMap[alert.type] || Activity;
                return (
                  <motion.div
                    key={alert.id}
                    className="flex flex-col gap-4 p-6 rounded-3xl bg-white border border-olive/5 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-6">
                      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner", colorMap[alert.type])}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-olive">{alert.title}</h4>
                          <span className="text-[8px] uppercase font-black px-2 py-0.5 bg-olive/5 text-olive/40 rounded-full">
                            {t(alert.type)}
                          </span>
                        </div>
                        <p className="text-sm text-olive/60 leading-relaxed italic">{alert.description}</p>
                      </div>
                      <button 
                        onClick={() => { onRedirect(alert.path); onClose(); }}
                        className="p-3 bg-olive/5 rounded-2xl hover:bg-gold hover:text-white transition-all group"
                      >
                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>

                    {alert.data && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-cream/50 rounded-2xl border border-olive/5 ml-18">
                        {Object.entries(alert.data).map(([key, value]) => (
                          <div key={key}>
                            <p className="text-[8px] uppercase font-black text-ink/30 mb-1">{key}</p>
                            <p className="text-xs font-bold text-olive">{value}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {alert.actions && (
                      <div className="flex flex-wrap gap-2 ml-18">
                        {alert.actions.map((action, idx) => (
                          <button
                            key={idx}
                            onClick={action.onClick}
                            className={cn(
                              "text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all",
                              action.variant === 'primary' ? "bg-olive text-cream hover:bg-gold" : 
                              action.variant === 'danger' ? "bg-rose-50 text-rose-600 hover:bg-rose-100" :
                              "bg-olive/5 text-olive/60 hover:bg-olive/10"
                            )}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="p-8 bg-sand/30 border-t border-olive/5 flex justify-end gap-4">
            <Button variant="ghost" onClick={onClose}>
              {t('ignoreForNow')}
            </Button>
            <Button variant="primary" onClick={onClose}>
              {t('understood')}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
