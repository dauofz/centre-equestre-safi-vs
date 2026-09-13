import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy as HorseIcon } from 'lucide-react';
import { Card } from './ui/Card';
import { useHorsesList } from '../hooks/queries';
import { cn } from '../lib/utils';
import { HorseDetail } from './HorseDetail';
import { Horse } from '../types';

interface HorsesGridProps {
  onZoomImage: (url: string) => void;
}

export function HorsesGrid({ onZoomImage }: HorsesGridProps) {
  const { t } = useTranslation();
  const horses = useHorsesList();
  const [selectedHorse, setSelectedHorse] = useState<Horse | null>(null);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <span className="text-gold font-black tracking-[0.3em] text-[10px] uppercase">{t('cavalerie')}</span>
          <h2 className="text-4xl font-bold mt-2">{t('cavalerie')}</h2>
        </div>
      </div>

      {horses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-black/5">
          <div className="w-20 h-20 bg-cream rounded-full flex items-center justify-center mx-auto mb-4">
            <HorseIcon className="w-10 h-10 text-ink/20" />
          </div>
          <h3 className="text-xl font-bold">{t('noHorses')}</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {horses.map((horse) => (
            <motion.div key={horse.id} layout>
              <Card 
                className="group cursor-pointer overflow-hidden p-0 h-full border-2 border-transparent hover:border-olive transition-all"
                onClick={() => setSelectedHorse(horse as Horse)}
              >
                <div className="aspect-[4/5] bg-cream relative overflow-hidden">
                  {(horse.imageUrl || horse.portraitUrl) ? (
                    <motion.img 
                      whileHover={{ scale: 1.15 }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      src={horse.imageUrl || horse.portraitUrl} 
                      alt={horse.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ink/10">
                      <HorseIcon className="w-16 h-16" />
                    </div>
                  )}
                  <div className={cn(
                    "absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                    horse.status === 'Active' ? "bg-green-100 text-green-700" : 
                    horse.status === 'Resting' ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"
                  )}>
                    {t(`horses.status_${horse.status.toLowerCase()}`) || t('status_default')}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold">{horse.name}</h3>
                  <p className="text-sm font-serif italic text-ink/60">
                    {horse.breed} • {horse.level}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedHorse && (
          <HorseDetail 
            horse={selectedHorse} 
            onClose={() => setSelectedHorse(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
