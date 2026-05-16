import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { User as UserIcon, Camera, LogOut, Calendar, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from './ui/Button';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationContext';
import { Member } from '../types';

interface MemberProfileProps {
  onLogout: () => void;
  onUpdate: (data: any) => void;
  onCancelBooking: (id: string) => void;
}

export function MemberProfile({ onLogout, onUpdate, onCancelBooking }: MemberProfileProps) {
  const { t } = useTranslation();
  const { user, member } = useAuth();
  const { lessons, galopLevels } = useData();
  const { showNotification } = useNotifications();
  const [profileData, setProfileData] = useState<Partial<Member>>(member || {});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasChanges = () => {
    if (!member) return false;
    
    const fieldsToCompare: (keyof Member)[] = [
      'displayName',
      'phoneNumber',
      'galop',
      'email',
      'address',
      'postalCode',
      'city',
      'country'
    ];

    return fieldsToCompare.some(field => {
      const originalValue = member[field];
      const newValue = profileData[field];
      
      if (originalValue === undefined && newValue === '') return false;
      if (originalValue === null && newValue === '') return false;
      
      return String(originalValue || '') !== String(newValue || '');
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!hasChanges()) {
      showNotification({ 
        message: t('noChangesDetected'), 
        type: 'info' 
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onUpdate(profileData);
      showNotification({ message: t('profileUpdated') || 'Profil mis à jour avec succès' });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!member) return null;

  const getRoleLabel = (role: string) => {
    const key = `role_${role}`;
    const translated = t(key);
    return translated === key ? role : translated;
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        <div className="w-full md:w-1/3 flex flex-col items-center text-center">
          <div className="relative inline-block mb-6">
            <div className="w-40 h-40 bg-olive rounded-[40px] flex items-center justify-center text-white overflow-hidden border-4 border-white shadow-2xl mx-auto rotate-3">
              {user?.photoURL && user.photoURL.trim() !== "" ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon className="w-16 h-16" />
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 p-4 bg-gold text-white rounded-2xl shadow-lg border-2 border-white hover:scale-110 transition-transform">
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">{member.displayName}</h2>
          <p className="text-gold font-black tracking-[0.3em] text-[10px] uppercase mt-2">
            {member.roles && member.roles.length > 0 ? getRoleLabel(member.roles[0]) : t('rider')}
          </p>
          <div className="w-12 h-px bg-gold/30 my-6 mx-auto" />
          <Button variant="outline" onClick={onLogout} className="w-full flex items-center justify-center gap-2">
            <LogOut className="w-4 h-4" /> {t('logout')}
          </Button>
        </div>

        <div className="w-full md:w-2/3 space-y-12">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('fullName')}</label>
                <input 
                  type="text" 
                  value={profileData.displayName || ''}
                  onChange={e => setProfileData({...profileData, displayName: e.target.value})}
                  className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('phoneNumber')}</label>
                <input 
                  type="text" 
                  value={profileData.phoneNumber || ''}
                  onChange={e => setProfileData({...profileData, phoneNumber: e.target.value})}
                  placeholder="+212 ..."
                  className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('galopLevel')}</label>
                <select 
                  value={profileData.galop || 0}
                  onChange={e => setProfileData({...profileData, galop: e.target.value})}
                  className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all appearance-none"
                >
                  <option value="">{t('notSpecified')}</option>
                  {galopLevels && galopLevels.length > 0 ? (
                    galopLevels.map(l => (
                      <option key={l.id} value={l.name}>{l.name}</option>
                    ))
                  ) : (
                    [1,2,3,4,5,6,7].map(l => (
                      <option key={l} value={l.toString()}>Galop {l}</option>
                    ))
                  )}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">Email</label>
                <div className="space-y-1">
                  <input 
                    type="email" 
                    value={profileData.email || ''}
                    onChange={e => setProfileData({...profileData, email: e.target.value})}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                  <p className="text-[9px] text-ink/40 ml-4 italic leading-tight">
                    Note: La modification de l'email ici met à jour votre dossier. Pour changer votre identifiant de connexion, contactez l'administration.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-olive/10">
              <h3 className="text-sm font-black uppercase tracking-widest text-olive/40 mb-6 flex items-center gap-2">
                Coordonnées Postales
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">Adresse</label>
                  <input 
                    type="text" 
                    value={profileData.address || ''}
                    onChange={e => setProfileData({...profileData, address: e.target.value})}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">Code Postal</label>
                  <input 
                    type="text" 
                    value={profileData.postalCode || ''}
                    onChange={e => setProfileData({...profileData, postalCode: e.target.value})}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">Ville</label>
                  <input 
                    type="text" 
                    value={profileData.city || ''}
                    onChange={e => setProfileData({...profileData, city: e.target.value})}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">Pays</label>
                  <input 
                    type="text" 
                    value={profileData.country || ''}
                    onChange={e => setProfileData({...profileData, country: e.target.value})}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting} className="px-12 py-5 text-xs font-black uppercase tracking-widest flex items-center gap-2">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {t('saveChanges')}
            </Button>
          </form>

          <div className="space-y-6 pt-12 border-t border-olive/10">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <Calendar className="w-5 h-5 text-olive" />
              {t('nextSessions')}
            </h3>
            <div className="grid gap-4">
              {lessons.filter(l => l.riderIds.includes(user?.uid || '')).map(lesson => (
                <div key={lesson.id} className="flex items-center justify-between p-6 bg-white rounded-3xl border border-black/5 shadow-sm">
                  <div className="flex items-center gap-6">
                     <div className="w-12 h-12 bg-cream rounded-2xl flex flex-col items-center justify-center">
                        <span className="text-[10px] font-black uppercase leading-none mb-1">{format(new Date(lesson.start), 'MMM')}</span>
                        <span className="text-xl font-bold leading-none">{format(new Date(lesson.start), 'd')}</span>
                     </div>
                     <div>
                        <p className="font-bold">{lesson.title}</p>
                        <p className="text-sm text-ink/60 font-serif italic">{format(new Date(lesson.start), 'HH:mm')} • {lesson.lessonType ? t(lesson.lessonType.toLowerCase()) : ''}</p>
                     </div>
                  </div>
                  <Button variant="ghost" onClick={() => onCancelBooking(lesson.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 px-4 py-2">
                    {t('cancelBooking')}
                  </Button>
                </div>
              ))}
              {lessons.filter(l => l.riderIds.includes(user?.uid || '')).length === 0 && (
                <div className="p-12 text-center bg-cream/30 rounded-3xl border border-dashed border-ink/10">
                  <p className="text-ink/40 italic font-serif">{t('noMoreSessions')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
