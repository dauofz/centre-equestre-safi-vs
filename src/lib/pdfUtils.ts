<<<<<<< HEAD
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ClubSettings } from '../types';

/**
 * Génère une facture ou un reçu PDF 100% côté client (Gratuit).
 */
export const generateInvoicePDF = (transaction: any, clubSettings: ClubSettings | null) => {
  try {
    // Validation minimale des données
    if (!transaction) throw new Error("Données de transaction manquantes");

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const currency = clubSettings?.currencySymbol || 'DH';
    
    // --- Header : Identité du Club ---
    doc.setFontSize(22);
    doc.setTextColor(27, 48, 34); // Hunter Green (#1B3022)
    doc.setFont('helvetica', 'bold');
    doc.text(clubSettings?.appName || 'Centre Équestre de Safi', 14, 25);
    
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.setFont('helvetica', 'normal');
    doc.text(clubSettings?.address || 'Safi, Maroc', 14, 32);
    if (clubSettings?.whatsappNumber) {
      doc.text(`Contact : ${clubSettings.whatsappNumber}`, 14, 37);
    }

    // --- Ligne de séparation élégante ---
    doc.setDrawColor(27, 48, 34);
    doc.setLineWidth(0.5);
    doc.line(14, 42, pageWidth - 14, 42);

    // --- Informations Document ---
    const typeLabel = transaction.type === 'expense' ? 'DÉPENSE' : 'FACTURE';
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.text(`${typeLabel} N° : ${transaction.id?.slice(-8).toUpperCase() || 'TEMP'}`, 14, 55);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const dateValue = transaction.date?.toDate ? transaction.date.toDate() : new Date(transaction.date || Date.now());
    doc.text(`Date d'émission : ${dateValue.toLocaleDateString('fr-FR')}`, 14, 62);
    
    // Statut de paiement
    const status = (transaction.status || 'unpaid').toLowerCase();
    doc.setFont('helvetica', 'bold');
    if (status === 'paid') {
      doc.setTextColor(16, 185, 129); // Emerald 500
      doc.text('RÉGLÉE', pageWidth - 14, 55, { align: 'right' });
    } else {
      doc.setTextColor(244, 63, 94); // Rose 500
      doc.text('NON RÉGLÉE', pageWidth - 14, 55, { align: 'right' });
    }
    doc.setTextColor(0);
    doc.setFont('helvetica', 'normal');

    // --- Informations Client/Tiers ---
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Détails du destinataire :', 14, 75);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(transaction.displayName || transaction.title || 'Client / Adhérent', 14, 82);
    if (transaction.description) {
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(`Note : ${transaction.description}`, 14, 88);
    }

    // --- Table des Prestations ---
    const tableColumn = ["Désignation", "Qté", "Prix Unit.", "Total"];
    const tableRows = [];

    if (transaction.lines && transaction.lines.length > 0) {
      transaction.lines.forEach((line: any) => {
        tableRows.push([
          line.designation || 'Service équestre',
          line.quantity || 1,
          `${Number(line.unitPrice || 0).toLocaleString()} ${currency}`,
          `${Number(line.total || 0).toLocaleString()} ${currency}`
        ]);
      });
    } else {
      // Ligne par défaut si pas de lignes détaillées
      const amount = transaction.amount || transaction.totalTTC || 0;
      tableRows.push([
        transaction.description || 'Prestation équestre',
        "1",
        `${Number(amount).toLocaleString()} ${currency}`,
        `${Number(amount).toLocaleString()} ${currency}`
      ]);
    }

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 95,
      theme: 'grid',
      headStyles: { fillColor: [27, 48, 34], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 4 },
      columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 35, halign: 'right' },
        3: { cellWidth: 35, halign: 'right' }
      }
    });

    // --- Récapitulatif Financier ---
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    const totalAmount = transaction.totalTTC || transaction.amount || 0;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL À PAYER :`, pageWidth - 80, finalY);
    doc.text(`${Number(totalAmount).toLocaleString()} ${currency}`, pageWidth - 14, finalY, { align: 'right' });

    // --- Footer ---
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(150);
    const footerText = "Ce document fait office de pièce justificative officielle. Merci de votre confiance.";
    doc.text(footerText, pageWidth / 2, 285, { align: 'center' });

    // Sauvegarde
    const filename = `Facture_CES_${transaction.id?.slice(-6) || 'Doc'}.pdf`;
    doc.save(filename);
    return true;
  } catch (error) {
    console.error('PDF Generation Error:', error);
    throw error;
  }
};
=======
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ClubSettings } from '../types';

/**
 * Génère une facture ou un reçu PDF 100% côté client (Gratuit).
 */
export const generateInvoicePDF = (transaction: any, clubSettings: ClubSettings | null) => {
  try {
    // Validation minimale des données
    if (!transaction) throw new Error("Données de transaction manquantes");

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const currency = clubSettings?.currencySymbol || 'DH';
    
    // --- Header : Identité du Club ---
    doc.setFontSize(22);
    doc.setTextColor(27, 48, 34); // Hunter Green (#1B3022)
    doc.setFont('helvetica', 'bold');
    doc.text(clubSettings?.appName || 'Centre Équestre de Safi', 14, 25);
    
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.setFont('helvetica', 'normal');
    doc.text(clubSettings?.address || 'Safi, Maroc', 14, 32);
    if (clubSettings?.whatsappNumber) {
      doc.text(`Contact : ${clubSettings.whatsappNumber}`, 14, 37);
    }

    // --- Ligne de séparation élégante ---
    doc.setDrawColor(27, 48, 34);
    doc.setLineWidth(0.5);
    doc.line(14, 42, pageWidth - 14, 42);

    // --- Informations Document ---
    const typeLabel = transaction.type === 'expense' ? 'DÉPENSE' : 'FACTURE';
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.text(`${typeLabel} N° : ${transaction.id?.slice(-8).toUpperCase() || 'TEMP'}`, 14, 55);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const dateValue = transaction.date?.toDate ? transaction.date.toDate() : new Date(transaction.date || Date.now());
    doc.text(`Date d'émission : ${dateValue.toLocaleDateString('fr-FR')}`, 14, 62);
    
    // Statut de paiement
    const status = (transaction.status || 'unpaid').toLowerCase();
    doc.setFont('helvetica', 'bold');
    if (status === 'paid') {
      doc.setTextColor(16, 185, 129); // Emerald 500
      doc.text('RÉGLÉE', pageWidth - 14, 55, { align: 'right' });
    } else {
      doc.setTextColor(244, 63, 94); // Rose 500
      doc.text('NON RÉGLÉE', pageWidth - 14, 55, { align: 'right' });
    }
    doc.setTextColor(0);
    doc.setFont('helvetica', 'normal');

    // --- Informations Client/Tiers ---
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Détails du destinataire :', 14, 75);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(transaction.displayName || transaction.title || 'Client / Adhérent', 14, 82);
    if (transaction.description) {
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(`Note : ${transaction.description}`, 14, 88);
    }

    // --- Table des Prestations ---
    const tableColumn = ["Désignation", "Qté", "Prix Unit.", "Total"];
    const tableRows = [];

    if (transaction.lines && transaction.lines.length > 0) {
      transaction.lines.forEach((line: any) => {
        tableRows.push([
          line.designation || 'Service équestre',
          line.quantity || 1,
          `${Number(line.unitPrice || 0).toLocaleString()} ${currency}`,
          `${Number(line.total || 0).toLocaleString()} ${currency}`
        ]);
      });
    } else {
      // Ligne par défaut si pas de lignes détaillées
      const amount = transaction.amount || transaction.totalTTC || 0;
      tableRows.push([
        transaction.description || 'Prestation équestre',
        "1",
        `${Number(amount).toLocaleString()} ${currency}`,
        `${Number(amount).toLocaleString()} ${currency}`
      ]);
    }

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 95,
      theme: 'grid',
      headStyles: { fillColor: [27, 48, 34], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 4 },
      columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 35, halign: 'right' },
        3: { cellWidth: 35, halign: 'right' }
      }
    });

    // --- Récapitulatif Financier ---
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    const totalAmount = transaction.totalTTC || transaction.amount || 0;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL À PAYER :`, pageWidth - 80, finalY);
    doc.text(`${Number(totalAmount).toLocaleString()} ${currency}`, pageWidth - 14, finalY, { align: 'right' });

    // --- Footer ---
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(150);
    const footerText = "Ce document fait office de pièce justificative officielle. Merci de votre confiance.";
    doc.text(footerText, pageWidth / 2, 285, { align: 'center' });

    // Sauvegarde
    const filename = `Facture_CES_${transaction.id?.slice(-6) || 'Doc'}.pdf`;
    doc.save(filename);
    return true;
  } catch (error) {
    console.error('PDF Generation Error:', error);
    throw error;
  }
};
>>>>>>> f8b234e26f3b17821c42fff1f15a68ce7993c93f
