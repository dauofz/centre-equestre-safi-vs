import { useState, useCallback } from 'react';

export interface AdminUIState {
  searchMember: string;
  searchStaff: string;
  searchHorse: string;
  searchStock: string;
  searchTransaction: string;
  searchGalop: string;
  isMemberModalOpen: boolean;
  editingMember: any;
  isHorseModalOpen: boolean;
  editingHorse: any;
  isTransactionModalOpen: boolean;
  editingTransaction: any;
  isStockModalOpen: boolean;
  editingStock: any;
  isLessonModalOpen: boolean;
  editingLesson: any;
  isGalopModalOpen: boolean;
  editingGalop: any;
  isSidebarOpen: boolean;
}

export function useAdminUIState() {
  const [searchMember, setSearchMember] = useState('');
  const [searchStaff, setSearchStaff] = useState('');
  const [searchHorse, setSearchHorse] = useState('');
  const [searchStock, setSearchStock] = useState('');
  const [searchTransaction, setSearchTransaction] = useState('');
  const [searchGalop, setSearchGalop] = useState('');

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [isHorseModalOpen, setIsHorseModalOpen] = useState(false);
  const [editingHorse, setEditingHorse] = useState<any>(null);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<any>(null);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<any>(null);
  const [isGalopModalOpen, setIsGalopModalOpen] = useState(false);
  const [editingGalop, setEditingGalop] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const openMemberModal = useCallback((member?: any) => {
    setEditingMember(member || null);
    setIsMemberModalOpen(true);
  }, []);

  const closeMemberModal = useCallback(() => {
    setEditingMember(null);
    setIsMemberModalOpen(false);
  }, []);

  const openHorseModal = useCallback((horse?: any) => {
    setEditingHorse(horse || null);
    setIsHorseModalOpen(true);
  }, []);

  const closeHorseModal = useCallback(() => {
    setEditingHorse(null);
    setIsHorseModalOpen(false);
  }, []);

  const openTransactionModal = useCallback((transaction?: any) => {
    setEditingTransaction(transaction || null);
    setIsTransactionModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setEditingTransaction(null);
    setIsTransactionModalOpen(false);
  }, []);

  const openStockModal = useCallback((stock?: any) => {
    setEditingStock(stock || null);
    setIsStockModalOpen(true);
  }, []);

  const closeStockModal = useCallback(() => {
    setEditingStock(null);
    setIsStockModalOpen(false);
  }, []);

  const openLessonModal = useCallback((lesson?: any) => {
    setEditingLesson(lesson || null);
    setIsLessonModalOpen(true);
  }, []);

  const closeLessonModal = useCallback(() => {
    setEditingLesson(null);
    setIsLessonModalOpen(false);
  }, []);

  const openGalopModal = useCallback((galop?: any) => {
    setEditingGalop(galop || null);
    setIsGalopModalOpen(true);
  }, []);

  const closeGalopModal = useCallback(() => {
    setEditingGalop(null);
    setIsGalopModalOpen(false);
  }, []);

  return {
    searchMember, setSearchMember,
    searchStaff, setSearchStaff,
    searchHorse, setSearchHorse,
    searchStock, setSearchStock,
    searchTransaction, setSearchTransaction,
    searchGalop, setSearchGalop,
    isMemberModalOpen, setIsMemberModalOpen,
    editingMember, setEditingMember,
    openMemberModal, closeMemberModal,
    isHorseModalOpen, setIsHorseModalOpen,
    editingHorse, setEditingHorse,
    openHorseModal, closeHorseModal,
    isTransactionModalOpen, setIsTransactionModalOpen,
    editingTransaction, setEditingTransaction,
    openTransactionModal, closeTransactionModal,
    isStockModalOpen, setIsStockModalOpen,
    editingStock, setEditingStock,
    openStockModal, closeStockModal,
    isLessonModalOpen, setIsLessonModalOpen,
    editingLesson, setEditingLesson,
    openLessonModal, closeLessonModal,
    isGalopModalOpen, setIsGalopModalOpen,
    editingGalop, setEditingGalop,
    openGalopModal, closeGalopModal,
    isSidebarOpen, setIsSidebarOpen,
  };
}
