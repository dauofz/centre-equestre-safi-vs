import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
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

interface MemberGridCardProps {
  member: Member;
  onEdit: (m: Partial<Member> | null) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenModal: () => void;
}

export const MemberGridCard: React.FC<MemberGridCardProps> = ({
  member: m,
  onEdit,
  onArchive,
  onDelete,
  onOpenModal
}) => {
  const { t } = useTranslation();

  return (
    <motion.div 
      layout
      whileHover={{ y: -5 }}
      className="p-6 rounded-[32px] bg-white border border-olive/5 hover:border-gold transition-all group shadow-sm hover:shadow-md"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-14 h-14 rounded-2xl bg-olive/5 flex items-center justify-center font-serif text-2xl italic text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
          {m.displayName?.[0]}
        </div>
        <div className={cn(
          "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
          m.status === 'active' ? "bg-emerald-100 text-emerald-700" : 
          m.status === 'archived' ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"
        )}>
          {m.status === 'active' ? t('activeMember') : 
           m.status === 'archived' ? t('archived') : t('pendingActivation')}
        </div>
      </div>
      <h5 className="text-lg font-bold text-olive mb-1">{m.displayName}</h5>
      <p className="text-xs text-olive/40 font-mono mb-4">{m.email}</p>
      <div className="flex items-center justify-between pt-4 border-t border-olive/5">
        <span className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('galopLevel')} {m.galop || 0}</span>
        <ActionMenu 
          variant="list"
          onOpen={() => { onEdit(m); onOpenModal(); }}
          onEdit={() => { onEdit(m); onOpenModal(); }}
          onArchive={() => onArchive(m.uid)}
          onDelete={() => onDelete(m.uid)}
        />
      </div>
    </motion.div>
  );
};
