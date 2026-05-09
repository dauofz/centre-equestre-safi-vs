import React from 'react';
import { Horse } from '../../types';
import { HorseList } from '../HorseList';

interface HorsesModuleProps {
  horses: Horse[];
  filteredHorses: Horse[]; // Not strictly needed if HorseList handles its own search, but kept for compatibility
  searchHorse: string;
  setSearchHorse: (v: string) => void;
  onAddHorse: () => void;
  onEditHorse: (h: Horse) => void;
  onArchiveHorse: (h: Horse) => void;
  onDeleteHorse: (h: Horse) => void;
  onImport?: (file: File) => void;
}

export const HorsesModule: React.FC<HorsesModuleProps> = ({
  horses,
  searchHorse,
  setSearchHorse,
  onAddHorse,
  onEditHorse,
  onArchiveHorse,
  onDeleteHorse,
  onImport
}) => {
  return (
    <HorseList 
      horses={horses}
      onAddHorse={onAddHorse}
      onEditHorse={onEditHorse}
      onArchiveHorse={onArchiveHorse}
      onDeleteHorse={onDeleteHorse}
      searchQuery={searchHorse}
      onSearchChange={setSearchHorse}
      onImport={onImport}
    />
  );
};

