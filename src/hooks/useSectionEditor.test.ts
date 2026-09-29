import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSectionEditor } from './useSectionEditor';
import { ShowcaseSection } from '../types/showcase';

describe('useSectionEditor', () => {
  it('initialise les champs multilingues selon le type de section et préserve les champs structurels', () => {
    const heroSection: Partial<ShowcaseSection> = {
      id: 'sec-hero-1',
      type: 'hero_fullscreen',
      content: {
        ctaLink: '#services',
        cta2Link: '#contact',
        title: { fr: 'Titre FR', en: 'Title EN', es: '', ar: '' },
      },
    };

    const { result } = renderHook(() => useSectionEditor(heroSection));

    const content = result.current.editedSection?.content;
    expect(content).toBeDefined();
    // Non-multilingual fields preserved
    expect(content?.ctaLink).toBe('#services');
    expect(content?.cta2Link).toBe('#contact');
    // Multilingual fields specific to hero_fullscreen initialized
    expect(content?.title).toEqual({ fr: 'Titre FR', en: 'Title EN', es: '', ar: '' });
    expect(content?.subtitle).toEqual({ fr: '', en: '', es: '', ar: '' });
    expect(content?.badge).toEqual({ fr: '', en: '', es: '', ar: '' });
    expect(content?.ctaLabel).toEqual({ fr: '', en: '', es: '', ar: '' });
    expect(content?.cta2Label).toEqual({ fr: '', en: '', es: '', ar: '' });
    // Irrelevant multilingual fields (like body) should not be injected
    expect('body' in (content || {})).toBe(false);
  });

  it('gère les modifications de champs multilingues et scalaires', () => {
    const initialSection: Partial<ShowcaseSection> = {
      id: 'sec-bento-1',
      type: 'bento_services',
      content: {
        items: [{ id: 'srv-1', title: 'Service 1' }],
        title: { fr: 'Ancien titre', en: '', es: '', ar: '' },
      },
    };

    const { result } = renderHook(() => useSectionEditor(initialSection));

    // Modification d'un champ multilingue
    act(() => {
      result.current.handleContentChange('title', 'Nouveau titre');
    });

    expect(result.current.editedSection?.content?.title?.fr).toBe('Nouveau titre');

    // Modification d'un champ non-multilingue
    act(() => {
      result.current.handleContentChange('customScalar', 'valeur-brute');
    });

    expect((result.current.editedSection?.content as any)?.customScalar).toBe('valeur-brute');
    // items préservés
    expect(result.current.editedSection?.content?.items).toHaveLength(1);
  });
});
