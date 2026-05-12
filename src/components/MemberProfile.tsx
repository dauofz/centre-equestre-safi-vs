import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { User as UserIcon, Camera, LogOut, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from './ui/Button';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Member } from '../types';

interface MemberProfileProps {
  onLogout: () => void;
  onUpdate: (data: any) => void;
  onCancelBooking: (id: string) => void;
}

export function MemberProfile({ onLogout, onUpdate, onCancelBooking }: MemberProfileProps) {
  const { t } = useTranslation();
  const { user, member } = useAuth();
  const { lessons } = useData();
  const [profileData, setProfileData] = useState<Partial<Member>>(member || {});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(profileData);
  };

  if (!member) return null;

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        <div className="w-full md:w-1/3 flex flex-col items-center text-center">
          <div className="relative inline-block mb-6">
            <div className="w-40 h-40 bg-olive rounded-[40px] flex items-center justify-center text-white overflow-hidden border-4 border-white shadow-2xl mx-auto rotate-3">
              {user?.photoURL ? (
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
            {t('role_' + member.roles?.[0])}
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
                  onChange={e => setProfileData({...profileData, galop: parseInt(e.target.value)})}
                  className="w-full bg-cream border-transparent focus:border-olive focus:ring-0 rounded-2xl px-6 py-4 transition-all appearance-none"
                >
                  <option value={0}>{t('notSpecified')}</option>
                  {[1,2,3,4,5,6,7].map(l => (
                    <option key={l} value={l}>Galop {l}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-ink/40 ml-4">Email</label>
                <input 
                  type="email" 
                  disabled
                  value={member.email}
                  className="w-full bg-black/5 border-transparent rounded-2xl px-6 py-4 text-ink/40 cursor-not-allowed"
                />
              </div>
            </div>
            <Button type="submit" className="px-12 py-5 text-xs font-black uppercase tracking-widest">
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
