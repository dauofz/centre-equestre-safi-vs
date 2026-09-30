import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  User as UserIcon,
  Activity,
  ChevronDown,
  Award,
} from 'lucide-react';
import { HelpIcon } from './shared';
import { SessionType, Discipline } from '../../types/planning';

interface LessonFormProps {
  formData: any;
  setFormData: (data: any) => void;
  instructors: any[];
}

export const LessonForm: React.FC<LessonFormProps> = ({
  formData,
  setFormData,
  instructors,
}) => {
  const { t } = useTranslation(['planning', 'common', 'members']);

  // Normalisation pour affichage select
  const currentSessionType: SessionType =
    formData.sessionType === 'group' || formData.type === 'group' || formData.type === 'lesson' || formData.type === 'club'
      ? 'group'
      : (formData.sessionType || formData.type || 'group');

  const currentDiscipline: Discipline =
    formData.discipline === 'cso' || formData.discipline === 'Jumping' || formData.lessonType === 'Jumping'
      ? 'cso'
      : formData.discipline === 'promenade' || formData.discipline === 'Walk' || formData.lessonType === 'Walk'
      ? 'promenade'
      : formData.discipline === 'baby_poney' || formData.discipline === 'Pony' || formData.lessonType === 'Pony'
      ? 'baby_poney'
      : (formData.discipline || 'dressage');

  return (
    <div className="space-y-8">
      {/* Ligne 1 : Titre et Type de séance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {t('planning:modals.title', { defaultValue: "Intitulé de la séance" })}
            </label>
            <HelpIcon text={t('planning:modals.planningHelp', { defaultValue: "Titre de la séance ou de l'événement pour le planning" })} />
          </div>
          <input
            required
            placeholder={t('planning:modals.lessonTitlePlaceholder', { defaultValue: "Ex : Cours Dressage - Débutant" })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.title || ''}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {t('planning:modals.lessonType', { defaultValue: "Type de séance" })}
            </label>
          </div>
          <div className="relative">
            <select
              className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
              value={currentSessionType}
              onChange={e => setFormData({ ...formData, sessionType: e.target.value, type: e.target.value })}
            >
              <option value="group">{t('planning:modals.lessonTypeClub', { defaultValue: "Séance Club / Collective" })}</option>
              <option value="private">{t('planning:modals.lessonTypePrivate', { defaultValue: "Cours Particulier" })}</option>
              <option value="event">{t('planning:modals.lessonTypeEvent', { defaultValue: "Événement / Compétition" })}</option>
              <option value="stage">{t('planning:modals.lessonTypeStage', { defaultValue: "Stage" })}</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Ligne 2 : Discipline et Description facultative */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {t('planning:modals.discipline', { defaultValue: "Discipline équestre" })}
            </label>
          </div>
          <div className="relative">
            <select
              className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
              value={currentDiscipline}
              onChange={e => setFormData({ ...formData, discipline: e.target.value })}
            >
              <option value="dressage">{t('planning:disciplines.dressage', { defaultValue: "Dressage" })}</option>
              <option value="cso">{t('planning:disciplines.cso', { defaultValue: "Saut d'obstacles (CSO)" })}</option>
              <option value="cross">{t('planning:disciplines.cross', { defaultValue: "Cross-country" })}</option>
              <option value="voltige">{t('planning:disciplines.voltige', { defaultValue: "Voltige" })}</option>
              <option value="baby_poney">{t('planning:disciplines.baby_poney', { defaultValue: "Baby Poney" })}</option>
              <option value="promenade">{t('planning:disciplines.promenade', { defaultValue: "Balade / Promenade" })}</option>
              <option value="theory">{t('planning:disciplines.theory', { defaultValue: "Théorie / Hippologie" })}</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('planning:modals.description', { defaultValue: "Description (facultative)" })}
          </label>
          <input
            placeholder={t('planning:modals.descriptionPlaceholder', { defaultValue: "Consignes, thème de la reprise..." })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.description || ''}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
      </div>

      {/* Ligne 3 : Date, Heure de début, Durée */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('planning:modals.date', { defaultValue: "Date prévue" })}
          </label>
          <input
            required
            type="date"
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.date || ''}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('planning:modals.startTime', { defaultValue: "Heure de début" })}
          </label>
          <input
            required
            type="time"
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.time || ''}
            onChange={e => setFormData({ ...formData, time: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('planning:modals.duration', { defaultValue: "Durée (minutes)" })}
          </label>
          <input
            type="number"
            min="15"
            step="15"
            placeholder={t('planning:modals.durationPlaceholder', { defaultValue: "60" })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.duration || ''}
            onChange={e => setFormData({ ...formData, duration: parseInt(e.target.value, 10) || '' })}
          />
        </div>
      </div>

      {/* Ligne 4 : Moniteur et Capacité maximale */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <UserIcon className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {t('planning:modals.instructor', { defaultValue: "Moniteur en charge" })}
            </label>
          </div>
          <div className="relative">
            <select
              className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
              value={formData.instructorId || formData.instructorUid || ''}
              onChange={e => setFormData({ ...formData, instructorId: e.target.value, instructorUid: e.target.value })}
            >
              <option value="">{t('planning:modals.selectInstructor', { defaultValue: "Choisir un moniteur..." })}</option>
              {instructors.map(inst => (
                <option key={inst.uid || inst.id} value={inst.uid || inst.id}>{inst.displayName || inst.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {t('planning:modals.maxRiders', { defaultValue: "Capacité maximale" })}
            </label>
          </div>
          <input
            type="number"
            min="1"
            placeholder={t('planning:modals.maxRidersPlaceholder', { defaultValue: "8" })}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
            value={formData.capacity !== undefined ? formData.capacity : (formData.maxRiders || '')}
            onChange={e => {
              const val = parseInt(e.target.value, 10);
              setFormData({ ...formData, capacity: val, maxRiders: val });
            }}
          />
        </div>
      </div>

      {/* Ligne 5 : Niveau requis */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <Activity className="w-3.5 h-3.5 text-gold" />
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('planning:modals.levelRequired', { defaultValue: "Niveau requis (Galop)" })}
          </label>
        </div>
        <div className="relative">
          <select
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
            value={formData.minLevel !== undefined ? formData.minLevel : (formData.levelRequired ?? 0)}
            onChange={e => {
              const val = parseInt(e.target.value, 10);
              setFormData({ ...formData, minLevel: val, levelRequired: val });
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7].map(g => (
              <option key={g} value={g}>
                {g === 0 ? (t('planning:modals.allLevels', { defaultValue: "Tous niveaux (Débutant inclus)" })) : `Galop ${g}`}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
