import React from 'react';
import { MotionLazy } from '../../ui/MotionLazy';
import { Icon } from '../ui/Icon';
import { Button } from '../ui/Button';
import { cn } from '../../../lib/utils';
import { useNotifications } from '../../../context/NotificationContext';

interface AnalyticsHeaderProps {
  kpiCols: number;
  setKpiCols: (cols: number) => void;
  timeRange: string;
  setTimeRange: (val: string) => void;
  filterStartDate: string;
  setFilterStartDate: (val: string) => void;
  filterEndDate: string;
  setFilterEndDate: (val: string) => void;
  filterHorseType: string;
  setFilterHorseType: (val: string) => void;
  onExport: () => void;
}

export const AnalyticsHeader: React.FC<AnalyticsHeaderProps> = ({
  kpiCols, setKpiCols, timeRange, setTimeRange,
  filterStartDate, setFilterStartDate, filterEndDate, setFilterEndDate,
  filterHorseType, setFilterHorseType, onExport
}) => {
  const { showNotification } = useNotifications();
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="space-y-2">
        <h2 className="text-[clamp(1.5rem,5vw,2.5rem)] font-serif italic text-olive">Cockpit de Pilotage</h2>
        <p className="text-[10px] uppercase font-black tracking-[0.4em] text-gold pl-2">Analytics Premium Powered by CES Intelligence</p>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-center bg-white/60 backdrop-blur-md p-4 rounded-[32px] border border-white/40 shadow-sm">
        <div className="flex items-center gap-3 bg-stone-50/50 p-1 rounded-xl mr-2 border border-stone-100">
          <span className="text-[8px] font-black uppercase text-stone-400 px-2 tracking-tighter">Colonnes :</span>
          {[3, 4, 6].map(cols => (
            <button key={cols} onClick={() => setKpiCols(cols)}
              className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold",
                kpiCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
              {cols}
            </button>
          ))}
        </div>

        <div className="h-8 w-px bg-stone-200 mx-2 hidden sm:block" />

        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-stone-50 border-none rounded-xl text-[10px] font-black uppercase px-4 py-2 focus:ring-1 focus:ring-gold tracking-widest cursor-pointer"
          >
            <option value="year">Année en cours</option>
            <option value="last12">12 derniers mois</option>
            <option value="quarter">Trimestre</option>
            <option value="month">Mois actuel</option>
          </select>
        </div>

        <Button variant="outline" onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className={cn("border-stone-200 text-[10px] font-black uppercase transition-all px-6",
            isFiltersOpen ? "bg-olive text-cream" : "text-stone-600")}>
          <Icon name="Filter" className={cn("w-4 h-4 mr-2", isFiltersOpen && "animate-pulse")} />
          {isFiltersOpen ? "Fermer Filtres" : "Filtres Avancés"}
        </Button>

        <Button onClick={onExport} className="bg-olive text-cream hover:bg-stone-800 text-[10px] font-black uppercase px-6">
          <Icon name="Download" className="w-4 h-4 mr-2" /> Rapport Complet
        </Button>
      </div>

      {/* ADVANCED FILTERS PANEL */}
      <MotionLazy component="AnimatePresence">
        {isFiltersOpen && (
          <MotionLazy component="motion.div"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden w-full max-w-4xl"
          >
            <div className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-[32px] p-8 mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-left shadow-2xl">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Période d'analyse</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[7px] uppercase font-bold text-stone-400 ml-1">Début</span>
                    <input type="month" value={filterStartDate}
                      onChange={(e) => setFilterStartDate(e.target.value)}
                      className="w-full bg-stone-50 border-none rounded-xl text-xs font-bold p-3" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[7px] uppercase font-bold text-stone-400 ml-1">Fin</span>
                    <input type="month" value={filterEndDate}
                      onChange={(e) => setFilterEndDate(e.target.value)}
                      className="w-full bg-stone-50 border-none rounded-xl text-xs font-bold p-3" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Segmentation Cavalerie</label>
                <select value={filterHorseType} onChange={(e) => setFilterHorseType(e.target.value)}
                  className="w-full bg-stone-50 border-none rounded-xl text-[10px] font-bold p-4">
                  <option value="all">Toute la cavalerie</option>
                  <option value="club">Chevaux de club</option>
                  <option value="private">Chevaux de propriétaires</option>
                  <option value="ponies">Poneys</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Indicateurs Cibles</label>
                <div className="flex flex-wrap gap-2">
                  {["Chiffre d'affaires", 'Dépenses', 'Taux de remplissage', 'Inscriptions'].map(f => (
                    <button key={f}
                      className="px-3 py-1.5 rounded-full bg-stone-50 text-[8px] font-black uppercase tracking-widest border border-stone-100 hover:bg-gold hover:text-white transition-all">{f}</button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-3 pt-6 border-t border-stone-100 flex justify-end gap-4">
                <button onClick={() => setIsFiltersOpen(false)}
                  className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:underline">Annuler</button>
                <Button onClick={() => { showNotification({ message: "Application des filtres analytiques..." }); setIsFiltersOpen(false); }}
                  className="bg-olive text-cream px-8 py-3 rounded-2xl text-[10px] font-black uppercase">Appliquer l'analyse</Button>
              </div>
            </div>
          </MotionLazy>
        )}
      </MotionLazy>
    </div>
  );
};
