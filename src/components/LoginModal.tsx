import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { X, LogIn, Mail, Lock, ShieldCheck, Facebook, Apple } from 'lucide-react';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  OAuthProvider, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  browserPopupRedirectResolver
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Button } from './ui/Button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const provider = new GoogleAuthProvider();
      // browserPopupRedirectResolver is more robust for some iframed environments
      await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      onClose();
    } catch (error: any) {
      console.error("Google Login error:", error);
      if (error.code === 'auth/popup-blocked') {
        setMessage({ type: 'error', text: t('modals.authPopupBlocked') || "Fenêtre bloquée" });
      } else if (error.code === 'auth/network-request-failed') {
        setMessage({ type: 'error', text: t('modals.authNetworkError') || "Erreur réseau" });
      } else {
        setMessage({ type: 'error', text: t('modals.authErrorGeneric') || "Erreur authentification" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const provider = new FacebookAuthProvider();
      await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      onClose();
    } catch (error: any) {
      console.error("Facebook Login error:", error);
      setMessage({ type: 'error', text: t('authErrorGeneric') });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const provider = new OAuthProvider('apple.com');
      await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      onClose();
    } catch (error: any) {
      console.error("Apple Login error:", error);
      setMessage({ type: 'error', text: t('authErrorGeneric') });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onClose();
    } catch (error: any) {
      console.error("Email Login error:", error);
      setMessage({ type: 'error', text: t('modals.loginFailed') || "Connexion échouée" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setMessage({ type: 'error', text: t('modals.enterEmail') || "Saisir email" });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage({ type: 'success', text: t('modals.resetEmailSent') || "Email envoyé" });
    } catch (error) {
      setMessage({ type: 'error', text: t('modals.resetEmailError') || "Erreur envoi" });
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-olive/60 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-cream w-full max-w-[400px] rounded-[24px] shadow-[0_32px_64px_-16px_rgba(30,41,33,0.3)] border border-white/50 overflow-hidden relative max-h-[95vh] overflow-y-auto no-scrollbar"
        >
          {/* Header/Close */}
          <div className="absolute top-4 right-4 z-10">
            <button onClick={onClose} className="p-2 bg-white/40 backdrop-blur-sm hover:bg-white/60 rounded-full transition-all group">
              <X className="w-4 h-4 text-olive/40 group-hover:text-olive group-hover:rotate-90 transition-all duration-300" />
            </button>
          </div>

          <div className="p-8">
            <div className="w-12 h-12 bg-olive/5 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
              <ShieldCheck className="w-6 h-6 text-olive" />
            </div>
            
            <div className="text-center mb-8">
              <h3 className="text-2xl font-serif italic text-olive mb-2">{t('modals.loginTitle') || "Connexion"}</h3>
              <p className="text-olive/40 text-[10px] uppercase font-black tracking-[0.2em] leading-relaxed">
                {t('modals.secureAuthByFirebase') || "Authentification Sécurisée"}
              </p>
            </div>

            {message && (
              <div className={`p-3 rounded-xl text-[10px] font-bold mb-6 text-center shadow-sm border ${
                message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-black text-olive/40 ml-3 tracking-wider">{t('modals.email') || "Email"}</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30 group-focus-within:text-gold transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('modals.emailPlaceholder') || "exemple@email.com"}
                    className="w-full bg-white border border-olive/5 rounded-xl py-3 pl-12 pr-4 text-sm text-olive placeholder:text-olive/20 focus:ring-4 focus:ring-gold/5 focus:border-gold/20 outline-none transition-all shadow-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-3">
                  <label className="text-[9px] uppercase font-black text-olive/40 tracking-wider">
                    {t('modals.password') || "Mot de passe"}
                  </label>
                  <button 
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[9px] font-bold text-gold hover:text-gold/80 hover:underline transition-all"
                  >
                    {t('modals.forgotPassword') || "Oublié ?"}
                  </button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30 group-focus-within:text-gold transition-colors" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-olive/5 rounded-xl py-3 pl-12 pr-4 text-sm text-olive placeholder:text-olive/20 focus:ring-4 focus:ring-gold/5 focus:border-gold/20 outline-none transition-all shadow-sm"
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 text-[10px] tracking-[0.2em] uppercase font-black bg-olive hover:bg-ink text-cream rounded-xl transition-all shadow-lg shadow-olive/10 disabled:opacity-50"
              >
                {isLoading ? '...' : (t('modals.loginAction') || "Se connecter")}
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-olive/10"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-black text-olive/20">
                <span className="bg-cream px-4 tracking-normal">{t('modals.or') || "Ou"}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button 
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="bg-white border border-olive/10 rounded-xl py-3 flex items-center justify-center hover:bg-olive/5 transition-all group shadow-sm disabled:opacity-50"
                title={t('modals.continueWithGoogle') || "Google"}
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
              </button>
              
              <button 
                onClick={handleFacebookLogin}
                className="bg-white border border-olive/10 rounded-xl py-3 flex items-center justify-center hover:bg-olive/5 transition-all group shadow-sm"
                title="Facebook"
              >
                <Facebook className="w-5 h-5 text-olive/40 group-hover:text-[#1877F2] transition-colors" />
              </button>

              <button 
                onClick={handleAppleLogin}
                className="bg-white border border-olive/10 rounded-xl py-3 flex items-center justify-center hover:bg-olive/5 transition-all group shadow-sm"
                title="Apple"
              >
                <Apple className="w-5 h-5 text-olive/40 group-hover:text-black transition-colors" />
              </button>
            </div>
            
            <p className="mt-10 text-[9px] uppercase font-black tracking-[0.5em] text-olive/10 text-center">
              {t('modals.sloganPrestige') || "CES Safi"}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
