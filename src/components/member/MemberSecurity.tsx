import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Lock, 
  Eye, 
  EyeOff, 
  Smartphone, 
  Globe, 
  History,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Loader2,
  ShieldEllipsis
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { cn } from '../../lib/utils';
import { 
  updatePassword, 
  reauthenticateWithCredential, 
  EmailAuthProvider,
  User
} from 'firebase/auth';

export const MemberSecurity = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showNotification, showAlert } = useNotifications();
  
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const validatePassword = (pass: string) => {
    const hasLength = pass.length >= 8;
    const hasNum = /\d/.test(pass);
    const hasUpper = /[A-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    return hasLength && hasNum && hasUpper && hasSpecial;
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (passwordForm.new !== passwordForm.confirm) {
      showAlert({ 
        title: t('common.error'), 
        message: t('modals.passwordsDoNotMatch'), 
        type: 'error' 
      });
      return;
    }

    if (passwordForm.new === passwordForm.current) {
      showAlert({ 
        title: t('modals.invalid'), 
        message: t('modals.newPasswordMustBeDifferent'), 
        type: 'warning' 
      });
      return;
    }

    if (!validatePassword(passwordForm.new)) {
      showAlert({ 
        title: t('modals.weakSecurity'), 
        message: t('modals.passwordRequirements'), 
        type: 'warning' 
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email!, passwordForm.current);
      await reauthenticateWithCredential(user as User, credential);
      await updatePassword(user as User, passwordForm.new);
      
      showNotification({ message: t('modals.passwordUpdateSuccess') });
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password') {
        showAlert({ title: t('common.error'), message: t('modals.incorrectCurrentPassword'), type: 'error' });
      } else {
        showAlert({ title: t('common.error'), message: t('modals.updateError'), type: 'error' });
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-serif italic text-olive">{t('modals.securityAndAccess')}</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">{t('modals.manageProtection')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Password Section */}
         <Card className="lg:col-span-2 p-10 bg-white rounded-[50px] shadow-2xl shadow-olive/5 border border-olive/5 space-y-8">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
                  <Lock className="w-6 h-6" />
               </div>
               <h3 className="text-2xl font-serif italic text-olive">{t('modals.changePassword')}</h3>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">{t('modals.currentPassword')}</label>
                    <input 
                      required
                      type="password" 
                      value={passwordForm.current}
                      onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                      placeholder="••••••••" 
                      className="w-full bg-cream border-none focus:ring-2 focus:ring-gold rounded-3xl py-4 px-8 font-bold text-olive shadow-inner" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">{t('modals.newPassword')}</label>
                    <input 
                      required
                      type="password" 
                      value={passwordForm.new}
                      onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                      placeholder="••••••••" 
                      className="w-full bg-cream border-none focus:ring-2 focus:ring-gold rounded-3xl py-4 px-8 font-bold text-olive shadow-inner" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">{t('modals.confirmNewPassword')}</label>
                    <input 
                      required
                      type="password" 
                      value={passwordForm.confirm}
                      onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                      placeholder="••••••••" 
                      className="w-full bg-cream border-none focus:ring-2 focus:ring-gold rounded-3xl py-4 px-8 font-bold text-olive shadow-inner" 
                    />
                  </div>
               </div>
               <Button 
                 type="submit"
                 disabled={isChangingPassword}
                 className="bg-olive hover:bg-gold text-white rounded-full px-10 py-4 text-[10px] font-black uppercase tracking-widest"
               >
                  {isChangingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2 inline" /> : null}
                  {t('modals.updatePasswordAction')}
               </Button>
            </form>

            <div className="pt-8 border-t border-olive/5">
               <div className="bg-gold/5 p-6 rounded-[32px] border border-gold/10 flex items-start gap-4">
                  <AlertTriangle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  <p className="text-xs text-olive/60 font-medium leading-relaxed">
                     <span className="font-bold text-olive">{t('modals.recommendation')} :</span> {t('modals.passwordSecurityTip')}
                  </p>
               </div>
            </div>
         </Card>

         {/* Sessions & 2FA */}
         <div className="space-y-8">
            <Card className="p-8 bg-olive text-white rounded-[40px] shadow-xl shadow-olive/20 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-bl-[60px]" />
               <h4 className="text-xl font-serif italic mb-6">{t('modals.twoFactorAuth')}</h4>
               <p className="text-white/60 text-xs mb-8 leading-relaxed">{t('modals.twoFactorDesc')}</p>
               <Button 
                onClick={() => showAlert({ title: t('modals.unavailable'), message: t('modals.twoFactorAdminConfig'), type: 'info' })}
                className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl py-4 text-[9px] font-black uppercase tracking-widest"
               >
                  {t('modals.checkEligibility')}
               </Button>
            </Card>

            <Card className="p-8 bg-white rounded-[40px] shadow-xl border border-olive/5">
               <h4 className="text-xl font-serif italic text-olive mb-6 flex items-center gap-2">
                  <History className="w-5 h-5 text-gold" /> {t('modals.activeSessions')}
               </h4>
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <Smartphone className="w-5 h-5 text-olive/20" />
                        <div>
                           <p className="text-sm font-bold text-olive">{t('modals.currentSession')}</p>
                           <p className="text-[9px] text-olive/30 font-bold uppercase tracking-widest">{user?.email} • {t('modals.active')}</p>
                        </div>
                     </div>
                     <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <div className="pt-4 border-t border-olive/5">
                    <p className="text-[10px] text-olive/30 italic">{t('modals.sessionInfoTip')}</p>
                  </div>
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
};
