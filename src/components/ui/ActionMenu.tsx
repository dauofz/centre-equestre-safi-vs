import React from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, Edit2, Archive, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Tooltip } from './Tooltip';

interface ActionMenuProps {
  onOpen: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
  className?: string;
  variant?: 'card' | 'list';
}

export function ActionMenu({ onOpen, onEdit, onArchive, onDelete, className, variant = 'card' }: ActionMenuProps) {
  const { t } = useTranslation();

  const actions = [
    { icon: Eye, onClick: onOpen, label: t('ouvrirLaFiche'), color: 'hover:bg-gold hover:text-white', textColor: 'text-gold' },
    { icon: Edit2, onClick: onEdit, label: t('edit'), color: 'hover:bg-olive hover:text-white', textColor: 'text-olive' },
    { icon: Archive, onClick: onArchive, label: t('archive'), color: 'hover:bg-amber-500 hover:text-white', textColor: 'text-amber-600' },
    { icon: Trash2, onClick: onDelete, label: t('delete'), color: 'hover:bg-rose-500 hover:text-white', textColor: 'text-rose-500' },
  ];

  return (
    <div className={cn("flex items-center gap-1 sm:gap-2", className)}>
      {actions.map((action, idx) => (
        <div key={`action-${idx}`}>
          <Tooltip content={action.label} position="top">
            <button
              onClick={(e) => {
                e.stopPropagation();
                action.onClick();
              }}
              className={cn(
                "group/btn relative flex items-center justify-center transition-all duration-300",
                "bg-white border border-olive/5 shadow-sm hover:shadow-md active:scale-95",
                variant === 'list' 
                  ? "w-8 h-8 sm:w-9 sm:h-9 rounded-xl" 
                  : "w-10 h-10 sm:w-11 sm:h-11 rounded-2xl",
                action.textColor,
                action.color
              )}
            >
              <action.icon className={cn(
                "transition-transform duration-300 group-hover/btn:scale-110",
                variant === 'list' ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-4 h-4 sm:w-5 sm:h-5"
              )} />
              
              {/* Active Feedback Dot */}
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-gold rounded-full scale-0 group-hover/btn:scale-100 transition-transform opacity-0 group-hover/btn:opacity-100" />
            </button>
          </Tooltip>
        </div>
      ))}
    </div>
  );
}
