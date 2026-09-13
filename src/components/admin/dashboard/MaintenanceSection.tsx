import React from 'react';
import { useTranslation } from 'react-i18next';
import { Database, Loader2 } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn } from '../../../lib/utils';
import { SeedingModal } from './SeedingModal';

interface MaintenanceSectionProps {
  shouldWipeOnSeed: boolean;
  setShouldWipeOnSeed: (val: boolean) => void;
  onFullExport: () => void;
  onFullImport: (file: File) => void;
  onSeed: () => void;
  isSeeding: boolean;
}

export const MaintenanceSection: React.FC<MaintenanceSectionProps> = ({
  shouldWipeOnSeed, setShouldWipeOnSeed, onFullExport, onFullImport, onSeed, isSeeding
}) => {
  const { t } = useTranslation();
  const fullImportRef = React.useRef<HTMLInputElement>(null);

  return (
    <>
      <div className="bg-stone-100 p-8 md:p-10 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-8 border border-stone-200">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center text-olive/20">
            <Database className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h4 className="text-xl font-serif italic text-olive">
              {t('dashboard.maintenance') || 'Maintenance globale'}
            </h4>
            <p className="text-[10px] uppercase font-black tracking-widest text-stone-400">
              {t('dashboard.maintenanceSubtitle') || 'Gérer les données de simulation et sauvegardes'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              className="hidden"
              checked={shouldWipeOnSeed}
              onChange={() => setShouldWipeOnSeed(!shouldWipeOnSeed)}
            />
            <div className={cn("w-12 h-6 rounded-full transition-all relative", shouldWipeOnSeed ? "bg-rose-500" : "bg-stone-300")}>
              <div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", shouldWipeOnSeed ? "left-7" : "left-1")} />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-stone-500 group-hover:text-rose-500">
              {t('dashboard.wipeBeforeSeed') || 'Vider avant simulation'}
            </span>
          </label>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onFullExport}
              className="bg-white text-olive border-stone-200 text-[9px] font-black uppercase py-4 px-8 rounded-2xl hover:bg-stone-50 shadow-sm">
              {t('dashboard.exportJson') || 'Exporter JSON'}
            </Button>
            <Button onClick={() => fullImportRef.current?.click()}
              className="bg-white text-olive border-stone-200 text-[9px] font-black uppercase py-4 px-8 rounded-2xl hover:bg-stone-50 shadow-sm">
              {t('dashboard.importCsv') || 'Importer CSV'}
            </Button>
            <Button onClick={onSeed} disabled={isSeeding}
              className={cn("text-[9px] font-black uppercase py-4 px-8 rounded-2xl transition-all shadow-lg min-w-[180px]",
                shouldWipeOnSeed ? "bg-rose-600 text-white" : "bg-gold text-olive")}>
              {isSeeding ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> {t('dashboard.seeding') || 'Simulation...'}
                </span>
              ) : (t('dashboard.seedData') || 'Simuler Big Data')}
            </Button>
          </div>
        </div>
        <input
          type="file"
          ref={fullImportRef}
          className="hidden"
          accept=".csv,.json"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFullImport(f); }}
        />
      </div>
      <SeedingModal isOpen={isSeeding} />
    </>
  );
};
