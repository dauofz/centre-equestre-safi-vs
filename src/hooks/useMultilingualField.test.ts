import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMultilingualField } from './useMultilingualField';
import { vitrineLangCodes } from '../config/vitrineLanguages';

describe('useMultilingualField (hook uniquement)', () => {
  const initial = { title: { fr: '', en: '', es: '', ar: '' } };

  it('fournit la langue active par défaut', () => {
    const { result } = renderHook(() =>
      useMultilingualField(initial, vi.fn())
    );
    expect(result.current.activeLang).toBe(vitrineLangCodes[0]); // 'fr'
  });

  it('handleContentChange met à jour la langue active via le setter', () => {
    const setValue = vi.fn();
    const { result } = renderHook(() =>
      useMultilingualField(initial, setValue)
    );
    act(() => {
      result.current.handleContentChange('title', 'Bonjour');
    });
    expect(setValue).toHaveBeenCalled();
    const updater = setValue.mock.calls[0][0];
    const updated = typeof updater === 'function' ? updater(initial) : updater;
    expect(updated?.title?.fr).toBe('Bonjour');
  });

  it('handleNestedContentChange met à jour la langue active dans un tableau', () => {
    const setValue = vi.fn();
    const nestedInitial = { items: [{ title: { fr: '', en: '', es: '', ar: '' } }] };
    const { result } = renderHook(() =>
      useMultilingualField(nestedInitial, setValue)
    );
    act(() => {
      result.current.handleNestedContentChange('items', 0, 'title', 'Item 1');
    });
    expect(setValue).toHaveBeenCalled();
    const updater = setValue.mock.calls[0][0];
    const updated = typeof updater === 'function' ? updater(nestedInitial) : updater;
    expect(updated?.items?.[0]?.title?.fr).toBe('Item 1');
  });
});