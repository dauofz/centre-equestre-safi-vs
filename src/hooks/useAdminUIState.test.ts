import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAdminUIState } from './useAdminUIState';

describe('useAdminUIState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useAdminUIState());

    expect(result.current.searchMember).toBe('');
    expect(result.current.searchHorse).toBe('');
    expect(result.current.searchStock).toBe('');
    expect(result.current.searchTransaction).toBe('');
    expect(result.current.isMemberModalOpen).toBe(false);
    expect(result.current.editingMember).toBeNull();
    expect(result.current.isSidebarOpen).toBe(false);
  });

  it('should update searchMember', () => {
    const { result } = renderHook(() => useAdminUIState());

    act(() => {
      result.current.setSearchMember('Jean');
    });

    expect(result.current.searchMember).toBe('Jean');
  });

  it('should open member modal with data', () => {
    const { result } = renderHook(() => useAdminUIState());
    const mockMember = { uid: '123', displayName: 'Jean Dupont' };

    act(() => {
      result.current.openMemberModal(mockMember);
    });

    expect(result.current.isMemberModalOpen).toBe(true);
    expect(result.current.editingMember).toEqual(mockMember);
  });

  it('should close member modal and reset editing', () => {
    const { result } = renderHook(() => useAdminUIState());

    act(() => {
      result.current.openMemberModal({ uid: '123' });
    });

    act(() => {
      result.current.closeMemberModal();
    });

    expect(result.current.isMemberModalOpen).toBe(false);
    expect(result.current.editingMember).toBeNull();
  });

  it('should open horse modal without data (new horse)', () => {
    const { result } = renderHook(() => useAdminUIState());

    act(() => {
      result.current.openHorseModal();
    });

    expect(result.current.isHorseModalOpen).toBe(true);
    expect(result.current.editingHorse).toBeNull();
  });

  it('should toggle sidebar', () => {
    const { result } = renderHook(() => useAdminUIState());

    expect(result.current.isSidebarOpen).toBe(false);

    act(() => {
      result.current.setIsSidebarOpen(true);
    });

    expect(result.current.isSidebarOpen).toBe(true);
  });

  it('should handle transaction modal lifecycle', () => {
    const { result } = renderHook(() => useAdminUIState());
    const mockTx = { id: 'tx1', amount: 100 };

    act(() => {
      result.current.openTransactionModal(mockTx);
    });

    expect(result.current.isTransactionModalOpen).toBe(true);
    expect(result.current.editingTransaction).toEqual(mockTx);

    act(() => {
      result.current.closeTransactionModal();
    });

    expect(result.current.isTransactionModalOpen).toBe(false);
    expect(result.current.editingTransaction).toBeNull();
  });

  it('should handle stock modal lifecycle', () => {
    const { result } = renderHook(() => useAdminUIState());
    const mockStock = { id: 's1', name: 'Foin' };

    act(() => {
      result.current.openStockModal(mockStock);
    });

    expect(result.current.isStockModalOpen).toBe(true);
    expect(result.current.editingStock).toEqual(mockStock);

    act(() => {
      result.current.closeStockModal();
    });

    expect(result.current.isStockModalOpen).toBe(false);
  });

  it('should handle lesson modal lifecycle', () => {
    const { result } = renderHook(() => useAdminUIState());

    act(() => {
      result.current.openLessonModal({ id: 'l1' });
    });

    expect(result.current.isLessonModalOpen).toBe(true);

    act(() => {
      result.current.closeLessonModal();
    });

    expect(result.current.isLessonModalOpen).toBe(false);
  });
});
