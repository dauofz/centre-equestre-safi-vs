import { useState, useCallback } from 'react';
import { vitrineLangCodes } from '../config/vitrineLanguages';

/**
 * Hook qui ne gère que la langue active et les setters pour les champs multilingues.
 * Il ne possède **pas** d'état interne pour le contenu ; il utilise le setter fourni.
 *
 * @param value          Valeur actuelle de l'objet contenant le champ à mettre à jour (ou null/undefined)
 * @param setValue       Setter réel fourni par le composant appelant
 * @param defaultLang    Langue active par défaut (fr par défaut)
 */
export function useMultilingualField<
  T extends object
>(
  value: T | null | undefined,
  setValue: React.Dispatch<React.SetStateAction<T | null | undefined>>,
  defaultLang: string = vitrineLangCodes[0] || 'fr'
) {
  const [activeLang, setActiveLang] = useState<string>(defaultLang);

  const handleContentChange = useCallback(
    (field: keyof T, val: string) => {
      setValue(prev => {
        if (prev === null || prev === undefined) return null as T | null | undefined;
        const copy = { ...prev };
        // Ensure we treat the field as a multilingual object (language => string)
        const fieldValue = copy[field] as Record<string, string> | undefined;
        const newFieldValue = {
          ...(fieldValue ?? {}),
          [activeLang]: val,
        };
        copy[field] = newFieldValue as any; // cast to keep TypeScript happy
        return copy;
      });
    },
    [activeLang]
  );

  const handleNestedContentChange = useCallback(
    (
      parentField: keyof T,
      index: number,
      subField: keyof any,
      val: string
    ) => {
      setValue(prev => {
        if (prev === null || prev === undefined) return null as T | null | undefined;
        const copy = { ...prev };
        const parentValue = Array.isArray(copy[parentField]) ? [...(copy[parentField] as any[])] : [];
        const item = { ...(parentValue[index] ?? {}) };
        const fieldValue = item[subField] as Record<string, string> | undefined;
        const newFieldValue = {
          ...(fieldValue ?? {}),
          [activeLang]: val,
        };
        item[subField] = newFieldValue as any;
        parentValue[index] = item;
        copy[parentField] = parentValue as any;
        return copy;
      });
    },
    [activeLang]
  );

  return {
    activeLang,
    setActiveLang,
    handleContentChange,
    handleNestedContentChange,
  };
}