import React, { createContext, useContext, useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ShowcaseSection, ActiveSection, MultilingualContent } from '../types/showcase';
import { useTranslation } from 'react-i18next';
import { COLLECTIONS } from '../constants/showcase';
import { DEFAULT_SECTIONS } from '../services/showcase/seed';

export interface ShowcaseContextType {
  /** Raw Firestore sections (multilingual content preserved) */
  rawSections: ShowcaseSection[];
  /** Resolved sections for current language */
  sections: ActiveSection[];
  loading: boolean;
  error: Error | null;
  dir: 'ltr' | 'rtl';
  /** Update raw sections locally (e.g. after drag & drop reorder) */
  setRawSections: React.Dispatch<React.SetStateAction<ShowcaseSection[]>>;
}

const ShowcaseContext = createContext<ShowcaseContextType>({
  rawSections: [],
  sections: [],
  loading: true,
  error: null,
  dir: 'ltr',
  setRawSections: () => {},
});

export const useShowcase = (): ShowcaseContextType => useContext(ShowcaseContext);

/**
 * Resolve a multilingual field to a plain string for the given language.
 */
function resolveML(value: MultilingualContent | string | undefined, lang: string): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string') return value;
  return (value as Record<string, string>)[lang] || value.fr || value.en || '';
}

/**
 * Resolve an entire ShowcaseSection to the current language.
 */
function resolveSection(section: ShowcaseSection, lang: string): ActiveSection {
  const { content, ...rest } = section;

  const resolvedItems = content.items?.map(item => ({
    ...item,
    imageUrl: (item as any).imageUrl || (item as any).image,
    type: (item as any).type || (item as any).mediaType,
    title: typeof item.title === 'object' && item.title !== null
      ? resolveML(item.title as MultilingualContent, lang)
      : item.title as string | undefined,
    description: typeof item.description === 'object' && item.description !== null
      ? resolveML(item.description as MultilingualContent, lang)
      : item.description as string | undefined,
    quote: typeof item.quote === 'object' && item.quote !== null
      ? resolveML(item.quote as MultilingualContent, lang)
      : item.quote as string | undefined,
    currency: typeof item.currency === 'object' && item.currency !== null
      ? resolveML(item.currency as MultilingualContent, lang)
      : item.currency as string | undefined,
    period: typeof item.period === 'object' && item.period !== null
      ? resolveML(item.period as MultilingualContent, lang)
      : item.period as string | undefined,
    features: item.features?.map(f =>
      typeof f === 'object' && f !== null ? resolveML(f as MultilingualContent, lang) || '' : f as string
    ),
    caption: typeof item.caption === 'object' && item.caption !== null
      ? resolveML(item.caption as MultilingualContent, lang)
      : undefined,
  }));

  return {
    ...rest,
    content: {
      title: resolveML(content.title, lang),
      subtitle: resolveML(content.subtitle, lang),
      body: resolveML(content.body, lang),
      badge: resolveML(content.badge, lang),
      ctaLabel: resolveML(content.ctaLabel, lang),
      ctaLink: resolveML(content.ctaLink, lang),
      cta2Label: resolveML(content.cta2Label, lang),
      cta2Link: resolveML(content.cta2Link, lang),
      items: resolvedItems,
      brandSlogan: resolveML(content.brandSlogan, lang),
      contact: content.contact,
      socials: content.socials,
      newsletter: content.newsletter
        ? {
            ...content.newsletter,
            placeholder: resolveML(content.newsletter.placeholder, lang),
          }
        : undefined,
      copyright: resolveML(content.copyright, lang),
    },
  };
}

interface ShowcaseProviderProps {
  children: React.ReactNode;
}

export const ShowcaseProvider: React.FC<ShowcaseProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();
  const lang = i18n.language?.split('-')[0] || 'fr';
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  const [rawSections, setRawSections] = useState<ShowcaseSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, COLLECTIONS.SITE_SECTIONS),
      orderBy('order', 'asc')
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          const defaultWithIds = DEFAULT_SECTIONS.map((sec, idx) => ({
            ...sec,
            id: `default_${sec.type}_${idx}`,
            visibility: 'all' as const,
          })) as ShowcaseSection[];
          setRawSections(defaultWithIds);
        } else {
          const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as ShowcaseSection[];
          setRawSections(data);
        }
        setLoading(false);
      },
      (err) => {
        console.error('ShowcaseContext snapshot error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Resolve sections for the current language, filtering to active ones only
  const sections: ActiveSection[] = rawSections
    .filter(s => s.isActive)
    .map(s => resolveSection(s, lang));

  return (
    <ShowcaseContext.Provider value={{ rawSections, sections, loading, error, dir, setRawSections }}>
      {children}
    </ShowcaseContext.Provider>
  );
};

export default ShowcaseContext;
