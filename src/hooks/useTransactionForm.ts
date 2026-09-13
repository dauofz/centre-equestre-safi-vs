import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { TransactionData, TransactionLine } from '../types';
import { MOROCCO_CITIES } from '../constants/moroccoCities';

export function useTransactionForm(
  formData: Partial<TransactionData>,
  setFormData: (data: any) => void,
  members: any[]
) {
  const { t } = useTranslation();

  const handleFileUploaded = useCallback((url: string) => {
    setFormData((prev: any) => ({
      ...prev,
      attachmentUrl: url,
      attachmentName: url ? 'Pièce jointe' : undefined
    }));
  }, [setFormData]);

  const handlePostalCodeChange = useCallback((code: string, isCompany: boolean) => {
    const city = MOROCCO_CITIES[code] || '';
    if (isCompany) {
      setFormData((prev: any) => ({ 
        ...prev, 
        companyPostalCode: code, 
        companyCity: city 
      }));
    } else {
      setFormData((prev: any) => ({ 
        ...prev, 
        postalCode: code, 
        city: city 
      }));
    }
  }, [setFormData]);

  const updateTotals = useCallback((lines: TransactionLine[]) => {
    const totalTTC = lines.reduce((acc, line) => acc + line.total, 0);
    setFormData((prev: any) => ({ 
      ...prev, 
      lines, 
      totalTTC,
      amountPaid: prev.type === 'payment' ? totalTTC : (prev.immediatePayment ? totalTTC : prev.amountPaid || 0)
    }));
  }, [setFormData]);

  const addLine = useCallback(() => {
    const newLine: TransactionLine = {
      id: crypto.randomUUID(),
      designation: '',
      quantity: 1,
      unitPrice: 0,
      tvaRate: 20,
      total: 0
    };
    updateTotals([...(formData.lines || []), newLine]);
  }, [formData.lines, updateTotals]);

  const removeLine = useCallback((id: string) => {
    updateTotals((formData.lines || []).filter(l => l.id !== id));
  }, [formData.lines, updateTotals]);

  const updateLine = useCallback((id: string, updates: Partial<TransactionLine>) => {
    const newLines = (formData.lines || []).map(line => {
      if (line.id === id) {
        const updated = { ...line, ...updates };
        updated.total = (updated.quantity * updated.unitPrice) * (1 + (updated.tvaRate / 100));
        return updated;
      }
      return line;
    });
    updateTotals(newLines);
    
    // Auto-fill title if empty and we are editing the first line
    if (id === formData.lines?.[0]?.id && updates.designation && !formData.title) {
       setFormData((prev: any) => ({ ...prev, title: updates.designation }));
    }
  }, [formData.lines, formData.title, updateTotals, setFormData]);

  const handleTypeChange = useCallback((newType: string, label: string) => {
    let newTitle = formData.title;
    if (!newTitle) {
      const dateStr = new Date().toLocaleDateString('fr-FR');
      const typeLabel = t(`modals.type${newType.charAt(0).toUpperCase() + newType.slice(1)}`) || label;
      newTitle = `${typeLabel} - ${dateStr}`;
    }
    setFormData((prev: any) => ({ ...prev, type: newType, title: newTitle }));
  }, [formData.title, setFormData, t]);

  const handleMemberChange = useCallback((uid: string) => {
    const member = members.find(m => m.uid === uid);
    const dateStr = new Date().toLocaleDateString('fr-FR');
    let newTitle = formData.title;
    if (!newTitle || newTitle.includes('Opération') || newTitle.includes('Dépense')) {
      const typeValue = formData.type || '';
      const typeLabel = (typeValue ? t(`modals.type${typeValue.charAt(0).toUpperCase() + typeValue.slice(1)}`) : '') || 'Opération';
      newTitle = `${typeLabel} - ${member?.displayName || 'Tiers'} - ${dateStr}`;
    }
    setFormData((prev: any) => ({ ...prev, memberUid: uid, userId: uid, title: newTitle, supplier: '' }));
  }, [formData.title, formData.type, members, setFormData, t]);

  return {
    handleFileUploaded,
    handlePostalCodeChange,
    updateTotals,
    addLine,
    removeLine,
    updateLine,
    handleTypeChange,
    handleMemberChange
  };
}
