import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Lock, Loader2, CheckCircle2, XCircle, ArrowRight, Mail, AlertCircle } from 'lucide-react';
import { invitationService, Invitation } from '../../services/invitationService';
import { Button } from '../ui/Button';
import { auth, db } from '../../lib/firebase';
import { createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '../../lib/utils';

export const MemberActivation = () => {
  const { token } = useParams<{ token: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setError("Token manquant.");
        setLoading(false);
        return;
      }

      try {
        const inv = await invitationService.getInvitation(token);
        if (!inv) {
          setError("Invitation introuvable ou invalide.");
        } else if (inv.status !== 'pending') {
          setError("Cette invitation a déjà été utilisée ou est expirée.");
        } else if (inv.expiresAt.toDate() < new Date()) {
          setError("Cette invitation a expiré.");
        } else {
          setInvitation(inv);
        }
      } catch (err) {
        console.error(err);
        setError("Une erreur est survenue lors de la vérification de l'invitation.");
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) {
      return "Le mot de passe doit contenir au moins 8 caractères.";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "Le mot de passe doit contenir au moins une lettre majuscule.";
    }
    if (!/[a-z]/.test(pwd)) {
      return "Le mot de passe doit contenir au moins une lettre minuscule.";
    }
    if (!/[0-9]/.test(pwd)) {
      return "Le mot de passe doit contenir au moins un chiffre.";
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)) {
      return "Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&* etc).";
    }
    return null;
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setError(null);

    if (password !== confirmPassword) {
      setValidationError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setValidationError(passwordError);
      return;
    }

    setIsActivating(true);
    setError(null);
    setValidationError(null);

    try {
      let userCredential;
      try {
        userCredential = await createUserWithEmailAndPassword(auth, invitation!.recipient.email, password);
      } catch (err: any) {
        if (err.code === 'auth/email-already-in-use') {
          try {
            userCredential = await signInWithEmailAndPassword(auth, invitation!.recipient.email, password);
            
            const memberDoc = await getDoc(doc(db, 'members', userCredential.user.uid));
            if (memberDoc.exists()) {
              const memberData = memberDoc.data();
              if (memberData.status === 'active') {
                setIsSuccess(true);
                setTimeout(() => navigate('/member/dashboard'), 2000);
                setIsActivating(false);
                return;
              }
            } else {
              await setDoc(doc(db, 'members', userCredential.user.uid), {
                uid: userCredential.user.uid,
                displayName: invitation!.recipient.name,
                email: invitation!.recipient.email,
                roles: invitation!.roles || [],
                status: 'active',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
              });
            }
          } catch (loginErr: any) {
            setError("Impossible d'accéder au compte. Contactez l'administration.");
            setIsActivating(false);
            return;
          }
        } else {
          throw err;
        }
      }

      const user = userCredential.user;
      await updateProfile(user, { displayName: invitation!.recipient.name });

      await setDoc(doc(db, 'members', user.uid), {
        uid: user.uid,
        displayName: invitation!.recipient.name,
        email: invitation!.recipient.email,
        roles: invitation!.roles || [],
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      await invitationService.markAsUsed(token!);

      setIsSuccess(true);
      setTimeout(() => navigate('/member/dashboard'), 3000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erreur lors de l'activation.");
    } finally {
      setIsActivating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-olive animate-spin" />
        <p className="text-olive/60 font-serif italic tracking-wide">Vérification de votre invitation...</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-12 px-6">
      <AnimatePresence mode="wait">
        {error ? (
          <motion.div 
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-12 rounded-[40px] shadow-2xl border border-rose-100 text-center space-y-6"
          >
            <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center mx-auto text-rose-500">
              <XCircle className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-serif italic text-rose-900">Oups !</h2>
              <p className="text-rose-700/60 font-medium">{error}</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/')} className="w-full">
              Retour à l'accueil
            </Button>
          </motion.div>
        ) : isSuccess ? (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-12 rounded-[40px] shadow-2xl border border-green-100 text-center space-y-8"
          >
            <div className="w-24 h-24 bg-green-50 rounded-[32px] flex items-center justify-center mx-auto text-green-500 relative">
               <motion.div 
                 initial={{ scale: 0 }}
                 animate={{ scale: 1 }}
                 transition={{ delay: 0.2, type: 'spring' }}
               >
                 <CheckCircle2 className="w-12 h-12" />
               </motion.div>
               <motion.div 
                 animate={{ scale: [1, 1.2, 1] }}
                 transition={{ repeat: Infinity, duration: 2 }}
                 className="absolute inset-0 bg-green-500/10 rounded-[32px] -z-10"
               />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-serif italic text-olive">Bienvenue parmi nous !</h2>
              <p className="text-olive/60 font-medium leading-relaxed">
                Votre compte est maintenant activé. Vous allez être redirigé vers votre espace membre.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-gold font-black uppercase tracking-widest text-[10px]">
              Chargement de votre dashboard <Loader2 className="w-3 h-3 animate-spin" />
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 md:p-14 rounded-[50px] shadow-2xl border border-olive/5 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-bl-[100px] -z-10" />
            
            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-gold font-black uppercase tracking-[0.2em] text-[10px]">
                  <ShieldCheck className="w-4 h-4" /> Activation Sécurisée
                </div>
                <h1 className="text-4xl md:text-5xl font-serif italic text-olive leading-tight">
                  Bonjour {invitation?.recipient.name},
                </h1>
                <p className="text-olive/60 font-medium text-lg leading-relaxed">
                  Votre accès au Centre Équestre de Safi est prêt. Choisissez un mot de passe pour finaliser votre inscription.
                </p>
              </div>

              <div className="p-6 bg-olive/5 rounded-3xl border border-olive/10 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-olive shadow-sm">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-olive/30">Identifiant de connexion</p>
                  <p className="font-bold text-olive">{invitation?.recipient.email}</p>
                </div>
              </div>

              <form onSubmit={handleActivate} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">Mot de passe</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-olive/20 group-focus-within:text-gold transition-colors" />
                      <input 
                        type="password"
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="w-full bg-cream border-none focus:ring-2 focus:ring-gold rounded-3xl py-5 pl-16 pr-8 font-bold text-olive shadow-inner"
                        placeholder="••••••••"
                      />
                    </div>
                    {password && (
                      <div className="mt-3 p-4 bg-cream rounded-2xl border border-olive/10 space-y-2">
                        <p className="text-[9px] font-black uppercase tracking-widest text-olive/40 mb-2">Critères de sécurité :</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className={`flex items-center gap-2 text-[8px] font-bold ${password.length >= 8 ? 'text-green-600' : 'text-olive/30'}`}>
                            <div className={`w-3 h-3 rounded-full ${password.length >= 8 ? 'bg-green-600' : 'bg-olive/20'}`} />
                            8+ caractères
                          </div>
                          <div className={`flex items-center gap-2 text-[8px] font-bold ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-olive/30'}`}>
                            <div className={`w-3 h-3 rounded-full ${/[A-Z]/.test(password) ? 'bg-green-600' : 'bg-olive/20'}`} />
                            Majuscule
                          </div>
                          <div className={`flex items-center gap-2 text-[8px] font-bold ${/[a-z]/.test(password) ? 'text-green-600' : 'text-olive/30'}`}>
                            <div className={`w-3 h-3 rounded-full ${/[a-z]/.test(password) ? 'bg-green-600' : 'bg-olive/20'}`} />
                            Minuscule
                          </div>
                          <div className={`flex items-center gap-2 text-[8px] font-bold ${/[0-9]/.test(password) ? 'text-green-600' : 'text-olive/30'}`}>
                            <div className={`w-3 h-3 rounded-full ${/[0-9]/.test(password) ? 'bg-green-600' : 'bg-olive/20'}`} />
                            Chiffre
                          </div>
                          <div className={`flex items-center gap-2 text-[8px] font-bold col-span-2 ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? 'text-green-600' : 'text-olive/30'}`}>
                            <div className={`w-3 h-3 rounded-full ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? 'bg-green-600' : 'bg-olive/20'}`} />
                            Caractère spécial (!@#$% etc)
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">Confirmer le mot de passe</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-olive/20 group-focus-within:text-gold transition-colors" />
                      <input 
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className="w-full bg-cream border-none focus:ring-2 focus:ring-gold rounded-3xl py-5 pl-16 pr-8 font-bold text-olive shadow-inner"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {validationError && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-5 bg-rose-50 border-2 border-rose-200 rounded-2xl flex items-start gap-3"
                    >
                      <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-rose-700">{validationError}</p>
                        <p className="text-[10px] text-rose-600/70 mt-1 font-medium">Veuillez corriger et réessayer.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button 
                  type="submit" 
                  disabled={isActivating}
                  className="w-full py-6 rounded-3xl bg-olive hover:bg-gold text-white text-xs font-black uppercase tracking-[0.2em] shadow-2xl shadow-olive/20 group"
                >
                  {isActivating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Activer mon compte <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>

              <p className="text-[10px] text-center text-olive/30 font-bold italic">
                En activant votre compte, vous acceptez les conditions générales du centre.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};