import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Users, ChevronRight } from 'lucide-react';
import { SectionLayout } from './SectionLayout';
import { cn } from '../../../lib/utils';

interface MemberTableProps {
  filteredMembers: any[];
  searchMember: string;
  setSearchMember: (val: string) => void;
  onEditMember: (m: any) => void;
  onNavigate: (id: string) => void;
}

export const MemberTable: React.FC<MemberTableProps> = ({
  filteredMembers, searchMember, setSearchMember, onEditMember, onNavigate
}) => {
  const { t } = useTranslation();

  const activeMembersCount = React.useMemo(
    () => filteredMembers.filter((m: any) => m.status === 'active').length,
    [filteredMembers]
  );
  const pendingMembersCount = React.useMemo(
    () => filteredMembers.filter((m: any) => m.status === 'pending').length,
    [filteredMembers]
  );

  const sideContent = (
    <div className="flex flex-col h-full gap-10">
      <div className="space-y-6">
        <h5 className="text-[10px] font-black uppercase tracking-widest text-stone-400">
          {t('dashboard.memberSummary') || 'Synthèse registre'}
        </h5>
        <div className="grid grid-cols-1 gap-4">
          <div className="p-6 bg-white rounded-[32px] border border-stone-100 flex flex-col gap-1">
            <span className="text-[9px] font-black text-stone-300 uppercase">
              {t('dashboard.activeMembers') || 'Membres actifs'}
            </span>
            <span className="text-3xl font-bold text-olive">{activeMembersCount}</span>
          </div>
          <div className="p-6 bg-white rounded-[32px] border border-stone-100 flex flex-col gap-1">
            <span className="text-[9px] font-black text-stone-300 uppercase">
              {t('dashboard.pendingMembers') || 'Dossiers à valider'}
            </span>
            <span className="text-3xl font-bold text-amber-500">{pendingMembersCount}</span>
          </div>
        </div>
      </div>
      <div className="pt-6 border-t border-stone-100">
        <p className="text-xs text-stone-400 italic leading-relaxed">
          {t('dashboard.memberQuote') || '"Gérez les accès au centre et suivez l\'engagement de vos cavaliers."'}
        </p>
      </div>
    </div>
  );

  return (
    <SectionLayout
      title={t('dashboard.memberDirectory') || 'Annuaire des adhérents'}
      subtitle={t('dashboard.memberSubtitle') || 'Base de données et inscriptions'}
      icon={Users}
      sideContent={sideContent}
    >
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-5 bg-stone-50 px-6 py-4 rounded-3xl border border-stone-100 focus-within:ring-2 focus-within:ring-gold/20 transition-all shadow-inner">
          <Search className="w-5 h-5 text-stone-200" />
          <input
            type="text"
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            placeholder={t('dashboard.searchMemberPlaceholder') || 'Rechercher par nom...'}
            className="bg-transparent border-none focus:ring-0 text-sm font-bold placeholder:text-stone-200 grow"
          />
        </div>
        <div className="overflow-x-auto rounded-[32px] border border-stone-50 bg-white">
          <table className="w-full text-left">
            <thead className="bg-stone-50/50">
              <tr className="border-b border-stone-50">
                <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest">
                  {t('dashboard.identity') || 'Identité'}
                </th>
                <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest">
                  {t('dashboard.type') || 'Type'}
                </th>
                <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest">
                  {t('dashboard.galop') || 'Galop'}
                </th>
                <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest text-right">
                  {t('dashboard.action') || 'Action'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filteredMembers.slice(0, 6).map((m: any) => (
                <tr key={m.uid} className="hover:bg-stone-50/30 transition-all text-sm group">
                  <td className="py-5 px-8 flex items-center gap-4 font-bold text-olive">{m.displayName}</td>
                  <td className="py-5 px-8">
                    <span className={cn(
                      "px-3 py-1 rounded-lg bg-stone-50 text-stone-500 uppercase font-black text-[9px]",
                      m.type === 'minor' ? "text-amber-600 bg-amber-50" : "text-emerald-600 bg-emerald-50"
                    )}>
                      {m.type === 'minor' ? (t('dashboard.minor') || 'Mineur') : (t('dashboard.adult') || 'Adulte')}
                    </span>
                  </td>
                  <td className="py-5 px-8 font-black text-olive/30">
                    {t('dashboard.level') || 'Niveau'} {m.galop || 0}
                  </td>
                  <td className="py-5 px-8 text-right">
                    <button onClick={() => onEditMember(m)}
                      className="w-10 h-10 rounded-xl bg-stone-50 text-stone-300 hover:text-gold transition-colors">
                      <ChevronRight className="w-5 h-5 mx-auto" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SectionLayout>
  );
};
