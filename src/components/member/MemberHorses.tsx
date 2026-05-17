import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy as HorseIcon, 
  ChevronRight, 
  Heart, 
  Activity, 
  Calendar,
  ShieldCheck,
  Info,
  Search,
  Grid,
  List as ListIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

export const MemberHorses = () => {
  const { t } = useTranslation();
  const { member } = useAuth();
  const { horses } = useData();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const ownedHorses = horses.filter(h => 
    (member?.ownedHorses || []).includes(h.id) || 
    h.ownerId === member?.uid
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-serif italic text-olive">{t('members.myHorses')}</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">{t('members.personalCavalryDesc')}</p>
        </div>
        <div className="flex bg-cream p-1 rounded-2xl border border-olive/5 shadow-sm">
           <button 
             onClick={() => setViewMode('grid')}
             className={cn("p-3 rounded-xl transition-all", viewMode === 'grid' ? "bg-white text-gold shadow-md" : "text-olive/20 hover:text-olive/40")}
           >
             <Grid className="w-5 h-5" />
           </button>
           <button 
             onClick={() => setViewMode('list')}
             className={cn("p-3 rounded-xl transition-all", viewMode === 'list' ? "bg-white text-gold shadow-md" : "text-olive/20 hover:text-olive/40")}
           >
             <ListIcon className="w-5 h-5" />
           </button>
        </div>
      </div>

      {ownedHorses.length > 0 ? (
        <div className={cn(
          "grid gap-8",
          viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
        )}>
          {ownedHorses.map((horse, idx) => (
            <motion.div
              key={horse.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="group bg-white rounded-[50px] shadow-xl hover:shadow-2xl border border-olive/5 overflow-hidden transition-all duration-700 flex flex-col h-full">
                 <div className="relative h-64 overflow-hidden">
                    {horse.portraitUrl ? (
                      <img src={horse.portraitUrl} alt={horse.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                    ) : (
                      <div className="w-full h-full bg-olive/5 flex items-center justify-center text-olive/10">
                        <HorseIcon className="w-20 h-20" />
                      </div>
                    )}
                    <div className="absolute top-6 right-6">
                       <span className={cn(
                         "px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest backdrop-blur-md border",
                         horse.status === 'Active' ? "bg-green-500/80 border-white/20 text-white" : "bg-gold/80 border-white/20 text-white"
                       )}>
                         {t(horse.status.toLowerCase())}
                       </span>
                    </div>
                 </div>

                 <div className="p-8 flex-1 space-y-6">
                    <div>
                       <h3 className="text-3xl font-serif italic text-olive group-hover:text-gold transition-colors">{horse.name}</h3>
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/20 mt-1">
                         {horse.breed} • {horse.sex === 'M' ? t('common.male') : horse.sex === 'F' ? t('common.female') : t('common.gelding')}
                       </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 bg-cream/50 rounded-[24px] border border-olive/5">
                          <p className="text-[8px] font-black uppercase text-olive/30 mb-1">{t('common.health')}</p>
                          <p className="text-xs font-bold text-olive flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-green-500" />
                             {horse.healthStatus ? t(horse.healthStatus.toLowerCase()) : t('common.stable')}
                          </p>
                       </div>
                       <div className="p-4 bg-cream/50 rounded-[24px] border border-olive/5">
                          <p className="text-[8px] font-black uppercase text-olive/30 mb-1">{t('common.level')}</p>
                          <p className="text-xs font-bold text-olive">{horse.level || t('common.club')}</p>
                       </div>
                    </div>

                    <div className="pt-6 border-t border-olive/5 flex items-center justify-between">
                       <div className="flex -space-x-2">
                          {[1,2,3].map(i => (
                            <div key={i} className="w-8 h-8 rounded-full bg-white border-2 border-cream flex items-center justify-center text-[10px] font-bold text-olive">
                               <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
                            </div>
                          ))}
                       </div>
                       <Button variant="ghost" className="text-gold group/btn text-[10px] font-black uppercase tracking-widest">
                          {t('common.fullDetails')} <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                       </Button>
                    </div>
                 </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-32 text-center bg-white/40 rounded-[60px] border-2 border-dashed border-olive/10 space-y-6">
           <div className="w-24 h-24 bg-olive/5 rounded-[40px] flex items-center justify-center mx-auto text-olive/10">
              <HorseIcon className="w-12 h-12" />
           </div>
           <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-2xl font-serif italic text-olive">{t('members.noHorsesLinked')}</h3>
              <p className="text-olive/40 font-medium leading-relaxed">
                {t('members.noPersonalHorseMessage')}
              </p>
           </div>
           <Button 
             variant="outline" 
             className="border-gold text-gold hover:bg-gold hover:text-white rounded-full px-12 py-5"
             onClick={() => window.location.href = `mailto:contact@safi.com?subject=${t('common.horseLinkRequest')} - ${member?.displayName}`}
           >
              {t('common.contactCenter')}
           </Button>
        </div>
      )}

      {/* Wellness Tip */}
      <div className="bg-olive p-10 md:p-14 rounded-[60px] text-white relative overflow-hidden group">
         <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
         <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="w-20 h-20 bg-gold rounded-[28px] flex items-center justify-center text-white shrink-0 shadow-2xl">
               <Info className="w-10 h-10" />
            </div>
            <div className="flex-1 space-y-2 text-center md:text-left">
               <h4 className="text-2xl font-serif italic">{t('common.didYouKnow')}</h4>
               <p className="text-white/40 font-medium leading-relaxed">
                 {t('common.groomingTipDesc')}
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};
