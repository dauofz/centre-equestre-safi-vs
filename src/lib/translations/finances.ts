export const financesTranslations = {
  fr: {
    financeModule: "Finances & Recettes",
    addTransaction: "Ajouter une transaction",
    editTransaction: "Modifier la transaction",
    searchTransaction: "Rechercher une transaction...",
    
    // Transaction Types
    type_invoice: "Facture",
    type_payment: "Paiement",
    type_quote: "Devis",
    type_credit_note: "Avoir",
    type_expense: "Dépense",
    expense: "Dépense",
    
    // Finance Fields
    companyDetails: "Coordonnées Entreprise",
    taxId: "ICE / ID Fiscal",
    legalAddress: "Adresse Siège Social",
    bankDetails: "Coordonnées Bancaires",
    iban: "RIB / IBAN",
    phone: "Téléphone",
    whatsappAvailable: "Disponible sur WhatsApp ?",
    whatsappHelp: "Indique si ce numéro est joignable via WhatsApp pour les échanges et relances.",
    companyPhone: "Téléphone entreprise",
    registrationNumberPlaceholder: "N° immatriculation",
    taxIdPlaceholder: "ICE / SIREN / SIRET",
    emailPlaceholder: "contact@entreprise.com",
    financeTableTiers: "Client / Fournisseur",
    noDescription: "Aucune description",
    recordedBy: "Saisi par",
    updatedBy: "Modifié par",
    createdAt: "Créé le",
    updatedAt: "Modifié le",
    method: "Méthode",
    filterByDate: "Date de pièce",
    filterByAmount: "Montant",
    minAmount: "Min",
    maxAmount: "Max",
    allTiers: "Tous les tiers",
    physicalPerson: "Particulier",
    legalPerson: "Professionnel / Entreprise",
    companyTypeNational: "Société Nationale",
    companyTypeForeign: "Société Étrangère",
    country: "Pays du siège social",
    registrationNumber: "N° d'immatriculation / SIRET",
    vatNumber: "N° de TVA / ICE",
    mandatoryField: "Champ obligatoire",
    attachJustificatif: "Joindre le justificatif",
    justificatifHelp: "Facture fournisseur, reçu, ticket ou devis signé. Ce document sera archivé avec la transaction.",
    categoryHelp: "Permet de classer l'opération pour la comptabilité et les analyses.",
    horseHelp: "Liez cette opération à un cheval spécifique pour son suivi de coût.",
    periodHelp: "Mois et année concernés par cette transaction (ex: pension).",
    typeHelp: "Sélectionnez la nature du flux financier.",
    amountHT: "Montant HT",
    amountTVA: "Montant TVA",
    amountTTC: "Total TTC",
    unitPriceHT: "Prix unitaire HT",
    unitPriceTTC: "Prix unitaire TTC",
    tvaRateHelp: "Taux de taxe applicable (0, 5, 10, 20...).",
    
    // Financial Status
    status_paid: "Payé",
    status_pending: "En attente",
    status_unpaid: "Impayé",
    status_refunded: "Remboursé",
    
    // Payment Methods
    cash: "Espèces",
    transfer: "Virement",
    on_site: "Sur place",
    
    // Transactions
    totalRevenue: "Recettes Totales",
    allTime: "Toutes périodes",
    noTransactions: "Aucune transaction enregistrée pour le moment.",
    
    // Alerts
    unpaid: "Impayé",
    finance: "Finance",
    unpaidAlert: "Facture impayée",
    impayesCritiques: "Impayés critiques",
    paiementsDuJour: "Paiements du jour",
    alertsTitle: "Alertes de gestion",
    alertsDashboard: "Tableau de bord d'Alertes",
    alertCategoryFinance: "Finances",
    
    // Actions
    remind: "Relancer",
    markAsPaid: "Marquer comme réglé",
    addPayment: "Ajouter un paiement",
    orderNow: "Commander",
    
    // Financial KPIs
    kpiRevenue: "Recettes Mensuelles",
    kpiUnpaidCount: "Retards de Paiement",
    totalRevenueLabel: "Recettes Totales",
    currentYear: "Année en cours",
    
    // Revenue and expenses
    revenue: "Revenue",
    detectedUnpaid: "Retards détectés",
    reminderSent: "Relance envoyée",
    
    // Transaction categories
    pension: "Pension",
    lesson: "Cours",
    stage: "Stage",
    care: "Soins",
    shop: "Vente Boutique",
    other: "Service Divers",
    feed: "Achat Foin",
    equipment: "Achat Matériel",
    vet: "Frais Vétérinaire",
    pharmacy: "Achats Pharmacie",
    structure: "Entretien Structure",
    
    // Financial reports
    exportCSV: "Exporter CSV",
    totalMonthlyRevenue: "Chiffre d'affaires mensuel",
    
    // Transaction form
    modals: {
      title: "Intitulé / Désignation",
      amountHelp: "Saisissez le montant exact de la prestation ou de l'achat.",
      paymentMethodHelp: "Précisez le mode de règlement utilisé pour la traçabilité comptable.",
      statusHelp: "Payé (validé), En attente (en cours), Non payé (à relancer).",
      memberStatusHelp: "Indiquez l'état actuel du compte de l'adhérent (Actif, Suspendu, etc.).",
    },
    
    // Financial status
    status: "Statut",
    amount: "Montant",
    date: "Date",
    
    // Financial metrics
    kpi_revenue: "Chiffre d'affaires",
    kpi_dossiers: "Dossiers incomplet",
  },
  en: {
    financeModule: "Finances & Revenue",
    addTransaction: "Add transaction",
    editTransaction: "Edit transaction",
    searchTransaction: "Search transaction...",
    
    // Transaction Types
    type_invoice: "Invoice",
    type_payment: "Payment",
    type_quote: "Quote",
    type_credit_note: "Credit Note",
    type_expense: "Expense",
    expense: "Expense",
    
    // Finance Fields
    companyDetails: "Company Details",
    taxId: "Tax ID / VAT",
    legalAddress: "Legal Address",
    bankDetails: "Bank Details",
    iban: "IBAN / Account No.",
    phone: "Phone",
    whatsappAvailable: "Available on WhatsApp?",
    whatsappHelp: "Indicates if this number is reachable via WhatsApp for communications.",
    companyPhone: "Company phone",
    registrationNumberPlaceholder: "Registration No.",
    taxIdPlaceholder: "VAT / SIREN / SIRET",
    emailPlaceholder: "contact@example.com",
    financeTableTiers: "Customer / Vendor",
    noDescription: "No description",
    recordedBy: "Recorded by",
    updatedBy: "Updated by",
    createdAt: "Created on",
    updatedAt: "Modified on",
    method: "Method",
    filterByDate: "Date of document",
    filterByAmount: "Amount",
    minAmount: "Min",
    maxAmount: "Max",
    allTiers: "All parties",
    physicalPerson: "Individual",
    legalPerson: "Company / Business",
    companyTypeNational: "National Company",
    companyTypeForeign: "Foreign Company",
    country: "Country of headquarters",
    registrationNumber: "Registration No. / SIRET",
    vatNumber: "VAT No. / Tax ID",
    mandatoryField: "Required field",
    attachJustificatif: "Attach justification",
    justificatifHelp: "Vendor invoice, receipt, ticket or signed quote. This document will be archived with the transaction.",
    categoryHelp: "Used to classify the operation for accounting and analysis.",
    horseHelp: "Link this operation to a specific horse for cost tracking.",
    periodHelp: "Month and year concerned by this transaction (e.g. boarding).",
    typeHelp: "Select the nature of the financial flow.",
    amountHT: "Amount excl. tax",
    amountTVA: "VAT Amount",
    amountTTC: "Total incl. tax",
    unitPriceHT: "Unit price excl. tax",
    unitPriceTTC: "Unit price incl. tax",
    tvaRateHelp: "Applicable tax rate (0, 5, 10, 20...).",
    
    // Financial Status
    status_paid: "Paid",
    status_pending: "Pending",
    status_unpaid: "Unpaid",
    status_refunded: "Refunded",
    
    // Payment Methods
    cash: "Cash",
    transfer: "Transfer",
    on_site: "On-site",
    
    // Transactions
    totalRevenue: "Total Revenue",
    allTime: "All periods",
    noTransactions: "No transactions recorded yet.",
    
    // Alerts
    unpaid: "Unpaid",
    finance: "Finance",
    unpaidAlert: "Unpaid invoice",
    impayesCritiques: "Critical unpaid invoices",
    paiementsDuJour: "Daily payments",
    alertsTitle: "Management Alerts",
    alertsDashboard: "Alerts Dashboard",
    alertCategoryFinance: "Finances",
    
    // Actions
    remind: "Follow up",
    markAsPaid: "Mark as settled",
    addPayment: "Add payment",
    orderNow: "Order",
    
    // Financial KPIs
    kpiRevenue: "Monthly Revenue",
    kpiUnpaidCount: "Payment Delays",
    totalRevenueLabel: "Total Revenue",
    currentYear: "Current year",
    
    // Revenue and expenses
    revenue: "Revenue",
    detectedUnpaid: "Delays detected",
    reminderSent: "Reminder sent",
    
    // Transaction categories
    pension: "Boarding",
    lesson: "Lesson",
    stage: "Camp",
    care: "Care",
    shop: "Shop Sale",
    other: "Various Services",
    feed: "Feed Purchase",
    equipment: "Equipment Purchase",
    vet: "Veterinary Fees",
    pharmacy: "Pharmacy Purchases",
    structure: "Structure Maintenance",
    
    // Financial reports
    exportCSV: "Export CSV",
    totalMonthlyRevenue: "Monthly turnover",
    
    // Transaction form
    modals: {
      title: "Title / Designation",
      amountHelp: "Enter the exact amount of the service or purchase.",
      paymentMethodHelp: "Specify the payment method used for accounting traceability.",
      statusHelp: "Paid (validated), Pending (ongoing), Unpaid (to follow up).",
      memberStatusHelp: "Indicate the current status of the member's account (Active, Suspended, etc.).",
    },
    
    // Financial status
    status: "Status",
    amount: "Amount",
    date: "Date",
    
    // Financial metrics
    kpi_revenue: "Turnover",
    kpi_dossiers: "Incomplete files",
  }
};