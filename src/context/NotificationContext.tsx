import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Notification, NotificationType } from '../components/ui/Notification';
import { AlertCircle, CheckCircle2, Info, HelpCircle, X, Trash2, Archive } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';
import { useTranslation } from 'react-i18next';

interface NotificationOptions {
  message: string;
  type?: NotificationType;
  duration?: number;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel?: () => void;
}

interface AlertOptions {
  title: string;
  message: string;
  buttonLabel?: string;
  type?: 'error' | 'warning' | 'info' | 'success';
}

interface NotificationContextType {
  showNotification: (options: NotificationOptions) => void;
  showAlert: (options: AlertOptions) => void;
  showConfirm: (options: ConfirmOptions) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useTranslation();
  const [notification, setNotification] = useState<NotificationOptions | null>(null);
  const [alert, setAlert] = useState<AlertOptions | null>(null);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);

  const showNotification = useCallback((options: NotificationOptions) => {
    setNotification(options);
  }, []);

  const showAlert = useCallback((options: AlertOptions) => {
    setAlert(options);
  }, []);

  const showConfirm = useCallback((options: ConfirmOptions) => {
    setConfirm(options);
  }, []);

  const handleConfirm = () => {
    if (confirm?.onConfirm) confirm.onConfirm();
    setConfirm(null);
  };

  const handleCancel = () => {
    if (confirm?.onCancel) confirm.onCancel();
    setConfirm(null);
  };

  return (
    <NotificationContext.Provider value={{ showNotification, showAlert, showConfirm }}>
      {children}
      
      {/* Toast Notifications */}
      <AnimatePresence>
        {notification && (
          <Notification
            message={notification.message}
            type={notification.type}
            duration={notification.duration}
            onClose={() => setNotification(null)}
          />
        )}
      </AnimatePresence>

      {/* Premium Alert Dialog */}
      <AnimatePresence>
        {alert && (
          <div className="fixed inset-0 z-[30000] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white p-10 rounded-[48px] shadow-2xl max-w-md w-full border border-olive/5 text-center relative overflow-hidden"
            >
              <div className={cn(
                "w-16 h-16 rounded-3xl flex items-center justify-center mb-6 mx-auto",
                alert.type === 'error' ? "bg-rose-50 text-rose-500" :
                alert.type === 'warning' ? "bg-amber-50 text-amber-500" :
                alert.type === 'success' ? "bg-emerald-50 text-emerald-500" :
                "bg-blue-50 text-blue-500"
              )}>
                {alert.type === 'error' && <AlertCircle className="w-8 h-8" />}
                {alert.type === 'warning' && <AlertCircle className="w-8 h-8" />}
                {alert.type === 'success' && <CheckCircle2 className="w-8 h-8" />}
                {(alert.type === 'info' || !alert.type) && <Info className="w-8 h-8" />}
              </div>
              
              <h3 className="text-2xl font-serif italic text-olive mb-3">{alert.title || (alert.type === 'error' ? t('dialog.error') : t('dialog.info'))}</h3>
              <p className="text-sm text-olive/60 mb-8">{alert.message}</p>
              
              <Button 
                onClick={() => setAlert(null)} 
                className="w-full py-6 rounded-2xl text-xs uppercase tracking-widest bg-olive text-cream hover:bg-gold"
              >
                {alert.buttonLabel || t('dialog.gotIt')}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Premium Confirm Dialog */}
      <AnimatePresence>
        {confirm && (
          <div className="fixed inset-0 z-[30000] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white p-10 rounded-[48px] shadow-2xl max-w-md w-full border border-olive/5 text-center"
            >
              <div className={cn(
                "w-16 h-16 rounded-3xl flex items-center justify-center mb-6 mx-auto",
                confirm.type === 'danger' ? "bg-rose-50 text-rose-500" :
                confirm.type === 'warning' ? "bg-amber-50 text-amber-500" :
                "bg-blue-50 text-blue-500"
              )}>
                {confirm.type === 'danger' ? <Trash2 className="w-8 h-8" /> : 
                 confirm.type === 'warning' ? <AlertCircle className="w-8 h-8" /> : 
                 <HelpCircle className="w-8 h-8" />}
              </div>
              
              <h3 className="text-2xl font-serif italic text-olive mb-3">{confirm.title || t('dialog.confirmation')}</h3>
              <p className="text-sm text-olive/60 mb-8">{confirm.message}</p>
              
              <div className="flex flex-col gap-3">
                <Button 
                  onClick={handleConfirm} 
                  className={cn(
                    "w-full py-6 rounded-2xl text-xs uppercase tracking-widest",
                    confirm.type === 'danger' ? "bg-rose-500 hover:bg-rose-600 text-white" : "bg-olive text-cream hover:bg-gold"
                  )}
                >
                  {confirm.confirmLabel || t('dialog.confirm')}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleCancel} 
                  className="w-full py-6 rounded-2xl text-xs uppercase tracking-widest text-olive/40 border-olive/10 hover:bg-olive/5"
                >
                  {confirm.cancelLabel || t('dialog.cancel')}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
