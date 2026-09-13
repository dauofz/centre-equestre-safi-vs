// Lazy PDF generator - dynamically loads heavy PDF dependencies only when needed
let pdfGeneratorPromise: Promise<((transaction: any, clubSettings: any) => Promise<Blob>)> | null = null;

const getPdfGenerator = async (): Promise<(transaction: any, clubSettings: any) => Promise<Blob>> => {
  if (!pdfGeneratorPromise) {
    pdfGeneratorPromise = (async () => {
      const jsPDF = (await import('jspdf')).default;
      // Import jspdf-autotable for table support (side-effect import)
      await import('jspdf-autotable');

      return async (transaction: any, clubSettings: any): Promise<Blob> => {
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
          doc.setTextColor(26);
          doc.setFont('helvetica', 'bold');
          doc.text(`${typeLabel} N°: ${transaction.id || 'XXXXXX'}`, 14, 50);

          doc.setFontSize(10);
          doc.setTextColor(100);
          doc.setFont('helvetica', 'normal');
          const date = new Date(transaction.date?.seconds * 1000 || transaction.date || Date.now());
          doc.text(`Date: ${date.toLocaleDateString()}`, 14, 57);

          // --- Informations du Client/Membre ---
          const memberName = typeof transaction === 'object' && transaction.displayName
            ? transaction.displayName
            : (typeof transaction === 'object' && transaction.clientName
              ? transaction.clientName
              : 'Client inconnu');
          doc.text(`Client: ${memberName}`, 14, 64);

          // --- Ligne de séparation ---
          doc.setDrawColor(200, 200, 200);
          doc.setLineWidth(0.3);
          doc.line(14, 70, pageWidth - 14, 70);

          // --- Détails de la transaction ---
          doc.setFontSize(12);
          doc.setTextColor(30);
          doc.setFont('helvetica', 'bold');
          const label = transaction.type === 'expense' ? 'DÉTAILS DE LA DÉPENSE' : 'DÉTAILS DE LA FACTURE';
          doc.text(label, 14, 78);

          // Create a simple table-like structure for the transaction details
          let yPosition = 86;
          const rowHeight = 10;

          const addRow = (label: string, value: string) => {
            doc.setFontSize(10);
            doc.setTextColor(80);
            doc.setFont('helvetica', 'bold');
            doc.text(`${label}:`, 14, yPosition);

            doc.setFontSize(10);
            doc.setTextColor(20);
            doc.setFont('helvetica', 'normal');
            doc.text(`${value}`, 60, yPosition);

            yPosition += rowHeight;
          };

          // Add transaction details
          addRow('Objet', transaction.description || 'Non spécifié');
          addRow('Montant', `${transaction.amount?.toFixed(2) || '0.00'} ${currency}`);
          addRow('Méthode de paiement', transaction.paymentMethod || 'Non spécifiée');
          addRow('Statut',
            transaction.status === 'paid' ? 'Payé' :
            transaction.status === 'pending' ? 'En attente' :
            transaction.status === 'unpaid' ? 'Impayé' :
            transaction.status === 'refunded' ? 'Remboursé' : transaction.status
          );

          // Add date if we haven't already shown it prominently
          if (yPosition < 120) {
            addRow('Date', date.toLocaleDateString());
          }

          // --- Pied de page ---
          const pageHeight = doc.internal.pageSize.getHeight();
          doc.setFontSize(8);
          doc.setTextColor(100);
          doc.setFont('helvetica', 'italic');

          const footerText = "Merci de votre confiance ! Centre Équestre de Safi";
          const textWidth = doc.getTextWidth(footerText);
          doc.text(footerText, (pageWidth - textWidth) / 2, pageHeight - 10);

          // Return the PDF as a blob
          return doc.output('blob');
        } catch (error) {
          console.error('Error generating PDF:', error);
          throw error;
        }
      };
    })();
  }

  return pdfGeneratorPromise;
};

// Wrapper function to use the lazy PDF generator
export const generatePdfAsync = async (transaction: any, clubSettings: any): Promise<Blob> => {
  const generator = await getPdfGenerator();
  return generator(transaction, clubSettings);
};