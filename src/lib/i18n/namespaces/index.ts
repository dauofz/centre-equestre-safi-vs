/**
 * Index des namespaces i18n
 * 
 * Ce fichier réexporte tous les namespaces de traduction.
 * Utilisé pour une importation centralisée et modulaire.
 * 
 * Architecture:
 * - common: Traductions communes (boutons, messages génériques)
 * - horses: Gestion de la cavalerie
 * - members: Gestion des adhérents
 * - finances: Gestion financière
 * - planning: Planning et séances
 * - admin: Panneau d'administration
 * - showcase: Site vitrine public
 */

export { default as commonTranslations } from './common';
export { default as horsesTranslations } from './horses';
export { default as membersTranslations } from './members';
export { default as financesTranslations } from './finances';
export { default as planningTranslations } from './planning';
export { default as adminTranslations } from './admin';
export { default as showcaseTranslations } from './showcase';

// Re-export types si nécessaire
export type { } from './common';
