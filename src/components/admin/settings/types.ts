export interface LanguageEntry {
  panel: boolean;
  vitrine: boolean;
  nameFr: string;
  nameEn: string;
}

export interface LanguageConfig {
  [key: string]: LanguageEntry;
}
