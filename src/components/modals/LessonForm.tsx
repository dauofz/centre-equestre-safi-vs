import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Calendar, 
  Clock, 
  Users, 
  User as UserIcon, 
  Activity,
  ChevronDown
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HelpIcon } from './shared';

interface LessonFormProps {
  formData: any;
  setFormData: (data: any) => void;
  instructors: any[];
}

export const LessonForm: React.FC<LessonFormProps> = ({
  formData,
  setFormData,
  instructors
}) => {
  const { t } = useTranslation(['planning', 'common', 'members']);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.title', { defaultValue: "Intitulé de la séance" })}</label>
            <HelpIcon text={t('planning:modals.planningHelp', { defaultValue: "Titre de la séance ou de l'événement pour le planning" })} />
          </div>
          <input 
            required 
            placeholder={t('planning:modals.lessonTitlePlaceholder', { defaultValue: "Ex : Cours Dressage - Débutant" })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.title || ''} 
            onChange={e => setFormData({...formData, title: e.target.value})}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.lessonType', { defaultValue: "Type de séance" })}</label>
          </div>
          <div className="relative">
            <select
              className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
              value={formData.type || 'lesson'}
              onChange={e => setFormData({...formData, type: e.target.value})}
            >
              <option value="lesson">{t('planning:modals.lessonTypeClub', { defaultValue: "Séance Club / Collective" })}</option>
              <option value="private">{t('planning:modals.lessonTypePrivate', { defaultValue: "Cours Particulier" })}</option>
              <option value="event">{t('planning:modals.lessonTypeEvent', { defaultValue: "Événement / Compétition" })}</option>
              <option value="stage">{t('planning:modals.lessonTypeStage', { defaultValue: "Stage" })}</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.date', { defaultValue: "Date prévue" })}</label>
          <input 
            required
            type="date"
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.date || ''} 
            onChange={e => setFormData({...formData, date: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.startTime', { defaultValue: "Heure de début" })}</label>
          <input 
            required
            type="time"
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.time || ''} 
            onChange={e => setFormData({...formData, time: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.duration', { defaultValue: "Durée (minutes)" })}</label>
          <input 
            type="number"
            placeholder={t('planning:modals.durationPlaceholder', { defaultValue: "60" })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.duration || ''} 
            onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <UserIcon className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.instructor', { defaultValue: "Moniteur en charge" })}</label>
          </div>
          <div className="relative">
            <select
              className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
              value={formData.instructorUid || ''}
              onChange={e => setFormData({...formData, instructorUid: e.target.value})}
            >
              <option value="">{t('planning:modals.selectInstructor', { defaultValue: "Choisir un moniteur..." })}</option>
              {instructors.map(inst => (
                <option key={inst.uid} value={inst.uid}>{inst.displayName}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.maxRiders', { defaultValue: "Capacité maximale" })}</label>
          </div>
          <input 
            type="number"
            placeholder={t('planning:modals.maxRidersPlaceholder', { defaultValue: "8" })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.capacity || ''} 
            onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <Activity className="w-3.5 h-3.5 text-gold" />
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('planning:modals.levelRequired', { defaultValue: "Niveau requis (Galop)" })}</label>
        </div>
        <select 
          className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
          value={formData.minLevel || 0}
          onChange={e => setFormData({...formData, minLevel: parseInt(e.target.value)})}
        >
          {[0,1,2,3,4,5,6,7].map(g => (
            <option key={g} value={g}>
              {g === 0 ? (t('planning:modals.allLevels', { defaultValue: "Tous niveaux (Débutant inclus)" })) : `Galop ${g}`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
