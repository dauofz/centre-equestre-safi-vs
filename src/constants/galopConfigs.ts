export interface GalopLevel {
  id: string;
  label: string;
  shortLabel: string;
  order: number;
}

export interface GalopConfig {
  id: string;
  name: string; // e.g. "Maroc (Faris)", "France (Galop)"
  levels: GalopLevel[];
}

export const DEFAULT_GALOP_CONFIGS: GalopConfig[] = [
  {
    id: 'maroc',
    name: 'Maroc (Faris 1-4)',
    levels: [
      { id: 'g1', label: 'Galop 1 (Faris 1)', shortLabel: 'G1', order: 1 },
      { id: 'g2', label: 'Galop 2 (Faris 2)', shortLabel: 'G2', order: 2 },
      { id: 'g3', label: 'Galop 3 (Faris 3)', shortLabel: 'G3', order: 3 },
      { id: 'g4', label: 'Galop 4 (Faris 4)', shortLabel: 'G4', order: 4 },
    ]
  },
  {
    id: 'france',
    name: 'France (Galop 1-7)',
    levels: [
      { id: 'g1', label: 'Galop 1', shortLabel: 'G1', order: 1 },
      { id: 'g2', label: 'Galop 2', shortLabel: 'G2', order: 2 },
      { id: 'g3', label: 'Galop 3', shortLabel: 'G3', order: 3 },
      { id: 'g4', label: 'Galop 4', shortLabel: 'G4', order: 4 },
      { id: 'g5', label: 'Galop 5', shortLabel: 'G5', order: 5 },
      { id: 'g6', label: 'Galop 6', shortLabel: 'G6', order: 6 },
      { id: 'g7', label: 'Galop 7', shortLabel: 'G7', order: 7 },
    ]
  }
];
