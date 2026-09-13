import React from 'react';
import { Clock, MessageCircle, Mail, Edit } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface AlertItemProps {
  alert: any;
  onEdit: (member: any) => void;
  members: any[];
}

export const AlertItem: React.FC<AlertItemProps> = ({ alert, onEdit, members }) => (
  <div className={cn("flex flex-col p-8 rounded-[32px] bg-white border transition-all hover:shadow-xl group min-h-[200px] h-full", alert.severity === 'critical' ? "border-rose-100 bg-rose-50/5" : "border-stone-100")}>
    <div className="flex justify-between items-center mb-6">
       <span className="text-[9px] uppercase font-black tracking-[0.2em] text-stone-400 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5" /> {alert.date}
       </span>
       {alert.severity === 'critical' && <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[7px] font-black uppercase">Urgent</span>}
    </div>
    <div className="flex-1 space-y-2 mb-8">
       <div className="flex justify-between items-start gap-4">
          <h6 className="text-sm font-bold text-olive line-clamp-2">{alert.label.split(' - ')[0]}</h6>
          {alert.amount && <span className="text-sm font-black text-rose-600 whitespace-nowrap">{alert.amount.toLocaleString()} DH</span>}
       </div>
       <p className="text-xs text-stone-400 leading-relaxed italic">{alert.label.split(' - ')[1] || alert.label}</p>
    </div>
    <div className="flex items-center gap-2 pt-6 border-t border-stone-50 mt-auto">
       <button onClick={(e) => { e.stopPropagation(); window.open(`https://wa.me/${alert.memberPhone?.replace(/\+/g, '')}`, '_blank'); }} className="flex-1 py-3.5 rounded-2xl bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20">
          <MessageCircle className="w-4 h-4" /> WhatsApp
       </button>
       <button onClick={(e) => { e.stopPropagation(); if (alert.memberEmail) window.location.href=`mailto:${alert.memberEmail}`; }} className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center border border-blue-100" title="Email"><Mail className="w-4 h-4" /></button>
       <button onClick={(e) => { e.stopPropagation(); const m = members.find((member: any) => member.uid === alert.memberId); if(m) onEdit(m); }} className="w-12 h-12 rounded-2xl bg-stone-50 text-stone-400 hover:bg-gold hover:text-white transition-all flex items-center justify-center border border-stone-100" title="Éditer"><Edit className="w-4 h-4" /></button>
    </div>
  </div>
);
