/**
 * Firestore Collection Names
 * Centralized to prevent hardcoded collection name leaks throughout the app.
 * All Firestore collection references should use these constants.
 */
export const COLLECTIONS = {
  // Members & Auth
  MEMBERS: 'members',
  INVITATIONS: 'invitations',

  // Horses & Tracking
  HORSES: 'horses',
  HORSE_ALERTS: 'horse_alerts',
  HEALTH_RECORDS: 'health_records',
  HOOF_CARE: 'hoof_care',
  FEEDING_PLANS: 'feeding_plans',
  TRAINING_SESSIONS: 'training_sessions',
  SKILL_ASSESSMENTS: 'skill_assessments',
  DOCUMENTS: 'documents',
  BEHAVIOR_NOTES: 'behavior_notes',
  CARE_TASKS: 'care_tasks',
  EVENTS: 'events',
  ALERTS: 'alerts',

  // Planning & Lessons
  LESSONS: 'lessons',

  // Finance
  TRANSACTIONS: 'transactions',

  // Stock
  STOCKS: 'stocks',

  // Content & Showcase
  SITE_SECTIONS: 'site_sections',
  SHOWCASE_SETTINGS: 'showcase_settings',
  NEWS: 'news',

  // Admin & Config
  CONFIGURATION: 'configuration',
  SETTINGS: 'settings',
  GALOP_LEVELS: 'galop_levels',
  ROLES: 'roles',
  SYSTEM: 'system',
} as const;

/** Document paths (collection/document) */
export const DOC_PATHS = {
  THEME: `${COLLECTIONS.SETTINGS}/theme`,
  LANGUAGES: `${COLLECTIONS.SETTINGS}/languages`,
  CENTER_INFO: `${COLLECTIONS.SHOWCASE_SETTINGS}/center_info`,
  CLUB_SETTINGS: `${COLLECTIONS.CONFIGURATION}/settings`,
  CONNECTION_TEST: `${COLLECTIONS.SYSTEM}/connection-test`,
} as const;
