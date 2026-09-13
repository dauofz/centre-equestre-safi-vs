import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils';
import { ActionMenu } from '../../ui/ActionMenu';

interface Member {
  uid: string;
  displayName: string;
  email: string;
  roles: string[];
  galop?: number;
  type?: 'adult' | 'minor';
  status?: string;
  isUnpaid?: boolean;
}

interface MemberTableViewProps {
  members: Member[];
  onEdit: (m: Partial<Member> | null) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenModal: () => void;
}

export const MemberTableView: React.FC<MemberTableViewProps> = ({
  members,
  onEdit,
  onArchive,
  onDelete,
  onOpenModal
}) => {
  const { t } = useTranslation();

  if (members.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm text-olive/30 italic font-bold">{t('noData')}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[700px]">
        <thead>
          <tr className="bg-olive/[0.02] border-b border-olive/5">
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('name')}</th>
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('email')}</th>
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('galopLevel')}</th>
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('status')}</th>
            <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
          </tr>
        </thead>
        <tbody>
          {members.map(m => (
            <tr key={m.uid} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
              <td className="px-8 py-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center font-serif text-lg italic text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                    {m.displayName?.[0]}
                  </div>
                  <span className="font-bold text-olive">{m.displayName}</span>
                </div>
              </td>
              <td className="px-8 py-6 text-sm text-olive/60 font-mono">{m.email}</td>
              <td className="px-8 py-6 text-sm font-bold text-olive/40">{m.galop || 0}</td>
              <td className="px-8 py-6">
                <span className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                  m.status === 'active' ? "bg-emerald-100 text-emerald-700" : 
                  m.status === 'archived' ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"
                )}>
                  {m.status === 'active' ? t('active') : t(`status_${m.status}`) || t('pendingActivation')}
                </span>
              </td>
              <td className="px-8 py-6">
                <div className="flex justify-end">
                  <ActionMenu 
                    variant="list"
                    onOpen={() => { onEdit(m); onOpenModal(); }}
                    onEdit={() => { onEdit(m); onOpenModal(); }}
                    onArchive={() => onArchive(m.uid)}
                    onDelete={() => onDelete(m.uid)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
