import { z } from 'zod';
import type { TFunction } from 'i18next';

/**
 * Builds a Zod validation schema for the horse form.
 * Factory function pattern required because `t()` is only available inside React.
 * @param t - i18n translation function (from useTranslation hook)
 */
export function getHorseValidationSchema(t: TFunction) {
  return z.object({
    // === IDENTITÉ ===
    name: z
      .string()
      .min(1, { message: t('modals.validation.nameRequired') || "Le nom de l'équidé est obligatoire" })
      .max(100, { message: t('modals.validation.nameMaxLength') || 'Le nom ne peut pas dépasser 100 caractères' }),

    breed: z
      .string()
      .min(1, { message: t('modals.validation.breedRequired') || 'La race est obligatoire' }),

    sex: z
      .string()
      .optional()
      .refine((val) => !val || ['M', 'F', 'G'].includes(val), {
        message: t('modals.validation.sexInvalid') || "Le sexe sélectionné n'est pas valide",
      }),

    birthDate: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: t('modals.validation.birthDateInvalid') || "La date de naissance n'est pas valide",
      }),

    coatColor: z.string().optional(),

    // === GÉNÉALOGIE ===
    sire: z.string().optional(),
    dam: z.string().optional(),

    // === IDENTIFICATION ÉLECTRONIQUE ===
    microchip: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^\d{15}$/.test(val),
        { message: t('modals.validation.microchipFormat') || 'La puce doit comporter exactement 15 chiffres' }
      ),

    passportNumber: z.string().optional(),

    // === GESTION & ÉTAT ===
    status: z
      .string()
      .min(1, { message: t('modals.validation.statusRequired') || "Le statut de l'animal est obligatoire" })
      .refine((val) => ['Active', 'Resting', 'Injured', 'Retired'].includes(val), {
        message: t('modals.validation.statusRequired') || "Le statut de l'animal est obligatoire",
      }),

    ownerType: z
      .preprocess((val) => (val === 'Club' ? 'CES' : val), z.enum(['CES', 'Private']))
      .default('CES'),

    ownerId: z.string().nullable().optional(),
    owner: z.string().nullable().optional(),

    // === SANTÉ ===
    healthStatus: z
      .string()
      .min(1, { message: t('modals.validation.healthStatusRequired') || 'Le statut de santé est obligatoire' }),

    // === MÉDIAS ===
    portraitUrl: z.string().optional(),

    // === CHAMPS OPTIONNELS SUPPLEMENTAIRES ===
    height: z.string().optional().refine(
      (val) => !val || !isNaN(Number(val)),
      { message: 'La taille doit être un nombre valide' }
    ).transform((val) => val ? Number(val) : undefined),

    notes: z.string().optional(),
    tags: z.string().optional(),
  });
}

/** Inféré automatiquement depuis le schéma — sert de type pour le formulaire */
export type HorseFormValues = z.infer<ReturnType<typeof getHorseValidationSchema>>;
