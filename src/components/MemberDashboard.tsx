import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Calendar, ChevronRight, Trophy as HorseIcon } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

interface MemberDashboardProps {
  onBookClick: () => void;
  onSeeAllHorses: () => void;
}

export function MemberDashboard({ onBookClick, onSeeAllHorses }: MemberDashboardProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { horses } = useData();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-olive font-semibold tracking-widest text-xs uppercase">{t('hello')}, {user?.displayName}</span>
          <h2 className="text-4xl font-bold mt-2">{t('yourDashboard')}</h2>
        </div>
        <Button onClick={onBookClick}>{t('bookLesson')}</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-olive" /> {t('nextSessions')}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-cream rounded-2xl border border-black/5">
              <div>
                <p className="font-bold">Dressage - Niveau 4</p>
                <p className="text-sm text-ink/60 italic font-serif">{t('tomorrowAt')} 14:30 • {t('facility1Title')}</p>
              </div>
              <ChevronRight className="text-olive" />
            </div>
            <div className="flex items-center justify-center p-8 bg-cream/50 rounded-2xl border border-dashed border-ink/10">
              <p className="text-ink/40 text-sm">{t('noMoreSessions')}</p>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <HorseIcon className="w-5 h-5 text-olive" /> {t('cavalerie')}
          </h3>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-black/5">
              <span className="text-ink/60">{t('active')}</span>
              <span className="font-bold">{horses.filter(h => h.status === 'Active').length}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-black/5">
              <span className="text-ink/60">{t('resting')}</span>
              <span className="font-bold">{horses.filter(h => h.status === 'Resting').length}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-ink/60">{t('injured')}</span>
              <span className="font-bold text-red-500">{horses.filter(h => h.status === 'Injured').length}</span>
            </div>
          </div>
          <Button variant="secondary" className="w-full mt-6" onClick={onSeeAllHorses}>
            {t('seeAll')}
          </Button>
        </Card>
      </div>
    </div>
  );
}
