import { useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useData } from '../context/DataContext';
import { useHorsesList } from './queries';

export function useMemberForm(formData: any, setFormData: (data: any) => void) {
  const { t } = useTranslation();
  const { galopLevels } = useData();
  const availableHorses = useHorsesList();
  const [horseSearch, setHorseSearch] = useState('');

  const isMinor = useMemo(() => {
    if (!formData.birthDate) return false;
    const today = new Date();
    const birthDate = new Date(formData.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age < 18;
  }, [formData.birthDate]);

  const handleZipChange = useCallback((val: string, targetPrefix: string = '') => {
    const updatedData = { ...formData };
    if (targetPrefix === 'tutor1') {
      updatedData.tutor1 = { ...formData.tutor1, zipCode: val };
      if (val === '46000') updatedData.tutor1.city = 'Safi';
    } else if (targetPrefix === 'tutor2') {
      updatedData.tutor2 = { ...formData.tutor2, zipCode: val };
      if (val === '46000') updatedData.tutor2.city = 'Safi';
    } else {
      updatedData.zipCode = val;
      if (val === '46000') updatedData.city = 'Safi';
    }
    setFormData(updatedData);
  }, [formData, setFormData]);

  const handleGalopSelect = useCallback((order: number, id: string) => {
    if (order === 0) {
      setFormData({ ...formData, galop: 0, galopHistory: [] });
      return;
    }
    const levels = galopLevels.filter(l => l.order <= order).map(l => l.id);
    setFormData({ ...formData, galop: order, galopHistory: levels });
  }, [formData, galopLevels, setFormData]);

  const filteredHorses = useMemo(() => {
    return availableHorses.filter(h => 
      h.name.toLowerCase().includes(horseSearch.toLowerCase()) ||
      h.breed?.toLowerCase().includes(horseSearch.toLowerCase())
    );
  }, [availableHorses, horseSearch]);

  return {
    isMinor,
    horseSearch,
    setHorseSearch,
    handleZipChange,
    handleGalopSelect,
    filteredHorses,
    galopLevels,
    availableHorses
  };
}
