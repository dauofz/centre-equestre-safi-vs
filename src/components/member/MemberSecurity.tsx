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
        title: 'Erreur', 
        message: 'Le nouveau mot de passe et sa confirmation ne correspondent pas.', 
        type: 'error' 
      });
      return;
    }

    if (passwordForm.new === passwordForm.current) {
      showAlert({ 
        title: 'Invalide', 
        message: 'Le nouveau mot de passe doit être différent de l\'actuel.', 
        type: 'warning' 
      });
      return;
    }

    if (!validatePassword(passwordForm.new)) {
      showAlert({ 
        title: 'Sécurité faible', 
        message: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, un chiffre et un symbole.', 
        type: 'warning' 
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email!, passwordForm.current);
      await reauthenticateWithCredential(user as User, credential);
      await updatePassword(user as User, passwordForm.new);
      
      showNotification({ message: 'Mot de passe mis à jour avec succès.' });
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password') {
        showAlert({ title: 'Erreur', message: 'Le mot de passe actuel est incorrect.', type: 'error' });
      } else {
        showAlert({ title: 'Erreur', message: 'Une erreur est survenue lors de la mise à jour.', type: 'error' });
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-serif italic text-olive">Sécurité & Accès</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">Gérez la protection de votre compte</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Password Section */}
         <Card className="lg:col-span-2 p-10 bg-white rounded-[50px] shadow-2xl shadow-olive/5 border border-olive/5 space-y-8">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
                  <Lock className="w-6 h-6" />
               </div>
               <h3 className="text-2xl font-serif italic text-olive">Changer le mot de passe</h3>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">Mot de passe actuel</label>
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
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">Nouveau mot de passe</label>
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
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">Confirmer le nouveau mot de passe</label>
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
                  Mettre à jour le mot de passe
               </Button>
            </form>

            <div className="pt-8 border-t border-olive/5">
               <div className="bg-gold/5 p-6 rounded-[32px] border border-gold/10 flex items-start gap-4">
                  <AlertTriangle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  <p className="text-xs text-olive/60 font-medium leading-relaxed">
                     <span className="font-bold text-olive">Recommandation :</span> Utilisez un mot de passe unique d'au moins 12 caractères combinant lettres, chiffres et symboles pour une sécurité maximale.
                  </p>
               </div>
            </div>
         </Card>

         {/* Sessions & 2FA */}
         <div className="space-y-8">
            <Card className="p-8 bg-olive text-white rounded-[40px] shadow-xl shadow-olive/20 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-bl-[60px]" />
               <h4 className="text-xl font-serif italic mb-6">Double Authentification</h4>
               <p className="text-white/60 text-xs mb-8 leading-relaxed">Ajoutez une couche de sécurité supplémentaire à votre compte.</p>
               <Button 
                onClick={() => showAlert({ title: 'Indisponible', message: 'La double authentification doit être configurée par l\'administration pour votre compte.', type: 'info' })}
                className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl py-4 text-[9px] font-black uppercase tracking-widest"
               >
                  Vérifier l'éligibilité
               </Button>
            </Card>

            <Card className="p-8 bg-white rounded-[40px] shadow-xl border border-olive/5">
               <h4 className="text-xl font-serif italic text-olive mb-6 flex items-center gap-2">
                  <History className="w-5 h-5 text-gold" /> Sessions actives
               </h4>
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <Smartphone className="w-5 h-5 text-olive/20" />
                        <div>
                           <p className="text-sm font-bold text-olive">Session Actuelle</p>
                           <p className="text-[9px] text-olive/30 font-bold uppercase tracking-widest">{user?.email} • Actif</p>
                        </div>
                     </div>
                     <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <div className="pt-4 border-t border-olive/5">
                    <p className="text-[10px] text-olive/30 italic">Les informations détaillées sur les sessions sont gérées par votre fournisseur d'accès (Google/Email).</p>
                  </div>
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
};
