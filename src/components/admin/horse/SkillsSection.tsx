import React from 'react';
import { useTranslation } from 'react-i18next';
import { Trophy, Star, ChevronRight, Edit3 } from 'lucide-react';
import { HorseSkillAssessment } from '../../../types';
import { Button } from '../../ui/Button';

interface SkillsSectionProps {
  horseId: string;
  assessments: HorseSkillAssessment[];
  onAddAssessment: () => void;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ horseId, assessments, onAddAssessment }) => {
  const { t } = useTranslation();

  const skillsList = [
    { id: 'dressage', label: 'Dressage', score: 4 },
    { id: 'jumping', label: 'Obstacle', score: 3 },
    { id: 'longe', label: 'Longe', score: 5 },
    { id: 'comportement', label: 'Comportement', score: 4 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('skills')}</h4>
        <Button onClick={onAddAssessment} size="sm">
          <Edit3 className="w-4 h-4 mr-2" /> {t('assessSkill') || 'Évaluer les compétences'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {skillsList.map((skill) => (
          <div key={skill.id} className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm text-center">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-4">{skill.label}</h5>
            <div className="flex items-center justify-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star 
                  key={s} 
                  className={cn("w-4 h-4", s <= skill.score ? "text-gold fill-gold" : "text-olive/10")} 
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[40px] border border-olive/5 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-olive/5 bg-olive/[0.02]">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive">{t('history')}</h5>
        </div>
        
        <div className="divide-y divide-olive/5">
          {assessments.length > 0 ? assessments.map((assessment) => (
            <div key={assessment.id} className="p-6 md:p-8 hover:bg-olive/[0.01] transition-colors group">
              <div className="flex items-center justify-between">
                <div>
                   <h6 className="font-bold text-olive">{assessment.type === 'initial' ? t('initialEval') : t('followUpEval')}</h6>
                   <p className="text-xs text-olive/40">{assessment.notes}</p>
                   <p className="text-[9px] text-olive/20 font-black uppercase tracking-widest mt-2">
                     {assessment.date?.toDate().toLocaleDateString()} — {assessment.assessedBy}
                   </p>
                </div>
                <button className="p-3 bg-olive/5 opacity-0 group-hover:opacity-100 transition-all rounded-xl hover:bg-gold hover:text-white">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-olive/20 uppercase font-black text-[10px] tracking-widest">
              {t('noAssessments') || 'Aucune évaluation récente'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Internal utility for Star rating
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
