import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Camera, LogOut, Calendar, Loader2, ChevronRight } from 'lucide-react';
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
  const navigate = useNavigate();

  const [error, setError] = useState<string | null>(null);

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
      'country',
      'discipline'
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
    setError(null);

    // Vérifier que la discipline est renseignée
    if (!profileData.discipline?.trim()) {
      setError('disciplineRequired');
      showNotification({ 
        message: t('modals.disciplineRequired') || 'La discipline de prédilection est obligatoire.', 
        type: 'error' 
      });
      return;
    }
    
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
      showNotification({ message: t('members.profileUpdatedSuccess') });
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
    return translated === key ? t('role_unknown') : translated;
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
                  placeholder={t('members.phonePlaceholder') || "+212 6..."}
                  className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('galopLevel')}</label>
                <select 
                  value={profileData.galop || 0}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '') {
                      setProfileData({...profileData, galop: '', galopHistory: []} as any);
                    } else {
                      const order = parseInt(val, 10);
                      const levels = (galopLevels || [])
                        .filter((l: any) => l.active !== false && l.order <= order)
                        .map((l: any) => l.id);
                      setProfileData({...profileData, galop: val, galopHistory: levels} as any);
                    }
                  }}
                  className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all appearance-none"
                >
                  <option value="">{t('notSpecified')}</option>
                  {galopLevels && galopLevels.length > 0 ? (
                    galopLevels.map(l => (
                      <option key={l.id} value={l.order}>{l.label}</option>
                    ))
                  ) : (
                    <option value="" disabled>{t('notSpecified')}</option>
                  )}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">
                  {t('modals.discipline')}
                  <span className="text-rose-400 ml-1">*</span>
                </label>
                <select 
                  value={profileData.discipline || ''}
                  onChange={e => {
                    setProfileData({...profileData, discipline: e.target.value});
                    if (error === 'disciplineRequired') setError(null);
                  }}
                  className={`w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all appearance-none ${error === 'disciplineRequired' ? 'ring-2 ring-rose-400' : ''}`}
                >
                  <option value="">{t('modals.selectDiscipline')}</option>
                  <option value="plat">{t('modals.disciplinePlat')}</option>
                  <option value="cso">{t('modals.disciplineCSO')}</option>
                  <option value="poney_club">{t('modals.disciplinePoney')}</option>
                  <option value="loisir">{t('modals.disciplineLoisir')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('members:email')}</label>
                <div className="space-y-1">
                  <input 
                    type="email" 
                    value={profileData.email || ''}
                    onChange={e => setProfileData({...profileData, email: e.target.value})}
                    placeholder={t('members.emailPlaceholder') || "exemple@email.com"}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                  <p className="text-[9px] text-ink/40 ml-4 italic leading-tight">
                    {t('members:emailChangeNote')}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-olive/10">
              <h3 className="text-sm font-black uppercase tracking-widest text-olive/40 mb-6 flex items-center gap-2">
                {t('members:postalDetails')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('members:address')}</label>
                  <input 
                    type="text" 
                    value={profileData.address || ''}
                    onChange={e => setProfileData({...profileData, address: e.target.value})}
                    placeholder={t('members.addressPlaceholder') || "N° et nom de rue, quartier..."}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('members:postalCode')}</label>
                  <input 
                    type="text" 
                    value={profileData.postalCode || ''}
                    onChange={e => setProfileData({...profileData, postalCode: e.target.value})}
                    placeholder={t('members.zipCodePlaceholder') || "Ex : 46000"}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('members:city')}</label>
                  <input 
                    type="text" 
                    value={profileData.city || ''}
                    onChange={e => setProfileData({...profileData, city: e.target.value})}
                    placeholder={t('members.cityPlaceholder') || "Ex : Safi"}
                    className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">{t('members:country')}</label>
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
            <div className="flex flex-row justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-3">
                <Calendar className="w-5 h-5 text-olive" />
                {t('planning.mesSeances')}
              </h3>
              <button 
                onClick={() => navigate('/member/planning')}
                className="group flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-gold transition-colors"
              >
                {t('common.seeAll')}
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
            {(() => {
              const userLessons = lessons.filter(l => l.riderIds.includes(user?.uid || ''));
              const nextLesson = userLessons[0];
              const remainingLessons = userLessons.slice(1);

              if (userLessons.length === 0) {
                return (
                  <div className="p-12 text-center bg-cream/30 rounded-3xl border border-dashed border-ink/10">
                    <p className="text-ink/40 italic font-serif mb-6">{t('noMoreSessions')}</p>
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/member/planning')}
                      className="border-olive text-olive hover:bg-olive hover:text-white rounded-full px-8"
                    >
                      {t('planning.viewSchedule')}
                    </Button>
                  </div>
                );
              }

              return (
                <div className="grid gap-4">
                  {/* Prochaine séance — carte proéminente */}
                  <div className="p-8 bg-white rounded-[32px] border border-olive/10 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-bl-[80px] -z-0" />
                    <div className="relative z-10 flex flex-col md:flex-row items-start gap-8">
                      <div className="w-24 h-24 bg-cream rounded-[24px] flex flex-col items-center justify-center shadow-inner border border-olive/5 shrink-0">
                        <span className="text-[10px] font-black uppercase text-gold tracking-widest mb-1">
                          {format(new Date(nextLesson.start), 'MMM')}
                        </span>
                        <span className="text-4xl font-black text-olive leading-none">
                          {format(new Date(nextLesson.start), 'd')}
                        </span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">{t('planning.nextSessionTitle')}</p>
                        <h4 className="text-2xl font-serif italic text-olive">{nextLesson.title}</h4>
                        <div className="flex flex-wrap gap-4 text-sm">
                          <span className="text-olive/60 font-medium">
                            {format(new Date(nextLesson.start), 'HH:mm')}
                          </span>
                          {nextLesson.lessonType && (
                            <span className="px-3 py-1 bg-cream rounded-full text-[9px] font-black uppercase tracking-widest text-olive/40 border border-olive/5">
                              {t(nextLesson.lessonType.toLowerCase())}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center h-full">
                        <button 
                          onClick={() => navigate('/member/planning')}
                          className="w-12 h-12 rounded-2xl bg-cream text-olive/40 hover:text-gold hover:bg-gold/10 transition-all flex items-center justify-center group/btn shadow-inner border border-olive/5"
                          title={t('planning.viewOnSchedule')}
                        >
                          <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-0.5 transition-transform" />
                        </button>
                      </div>
                      <Button variant="ghost" onClick={() => onCancelBooking(nextLesson.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 px-4 py-2 shrink-0">
                        {t('cancelBooking')}
                      </Button>
                    </div>
                  </div>

                  {/* Séances suivantes — liste compacte */}
                  {remainingLessons.map(lesson => (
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
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
