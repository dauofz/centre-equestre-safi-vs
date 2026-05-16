#!/usr/bin/env python3
"""
Script de traduction automatique pour compléter i18n.ts
Utilise des dictionnaires de traduction prédéfinis pour les termes techniques équestres
"""

import re

# Dictionnaire de traductions françaises vers autres langues
# Basé sur le contexte équestre du Centre Équestre de Safi

TRANSLATIONS = {
    # Termes généraux et navigation
    "type_tuteur": {
        "en": "Tutor",
        "ar": "ولي الأمر",
        "de": "Vormund",
        "it": "Tutore",
        "es": "Tutor"
    },
    "modify": {
        "en": "Modify",
        "ar": "تعديل",
        "de": "Ändern",
        "it": "Modifica",
        "es": "Modificar"
    },
    "archive": {
        "en": "Archive",
        "ar": "أرشفة",
        "de": "Archivieren",
        "it": "Archivia",
        "es": "Archivar"
    },
    "archived": {
        "en": "Archived",
        "ar": "مؤرشف",
        "de": "Archiviert",
        "it": "Archiviato",
        "es": "Archivado"
    },
    "archiveSuccess": {
        "en": "Successfully archived",
        "ar": "تمت الأرشفة بنجاح",
        "de": "Erfolgreich archiviert",
        "it": "Archiviato con successo",
        "es": "Archivado correctamente"
    },
    "confirmDelete": {
        "en": "Are you sure you want to delete this item?",
        "ar": "هل أنت متأكد من حذف هذا العنصر؟",
        "de": "Möchten Sie dieses Element wirklich löschen?",
        "it": "Sei sicuro di voler eliminare questo elemento?",
        "es": "¿Estás seguro de que deseas eliminar este elemento?"
    },
    "deleteSuccess": {
        "en": "Successfully deleted",
        "ar": "تم الحذف بنجاح",
        "de": "Erfolgreich gelöscht",
        "it": "Eliminato con successo",
        "es": "Eliminado correctamente"
    },
    "openProfile": {
        "en": "Open profile",
        "ar": "فتح الملف الشخصي",
        "de": "Profil öffnen",
        "it": "Apri profilo",
        "es": "Abrir perfil"
    },
    "horsePhoto": {
        "en": "Horse photo",
        "ar": "صورة الحصان",
        "de": "Pferdefoto",
        "it": "Foto del cavallo",
        "es": "Foto del caballo"
    },
    "confirmArchive": {
        "en": "Are you sure you want to archive this item?",
        "ar": "هل أنت متأكد من أرشفة هذا العنصر؟",
        "de": "Möchten Sie dieses Element wirklich archivieren?",
        "it": "Sei sicuro di voler archiviare questo elemento?",
        "es": "¿Estás seguro de que deseas archivar este elemento?"
    },
    "tutorAddressPlaceholder": {
        "en": "Complete postal address of the tutor",
        "ar": "العنوان البريدي الكامل لولي الأمر",
        "de": "Vollständige Postanschrift des Vormunds",
        "it": "Indirizzo postale completo del tutore",
        "es": "Dirección postal completa del tutor"
    },
    "tutorPhonePlaceholder": {
        "en": "06... or 07...",
        "ar": "06... أو 07...",
        "de": "06... oder 07...",
        "it": "06... o 07...",
        "es": "06... o 07..."
    },
    "tutorEmailPlaceholder": {
        "en": "email@example.com",
        "ar": "email@exemple.com",
        "de": "email@beispiel.de",
        "it": "email@esempio.it",
        "es": "email@ejemplo.com"
    },
    "tutorNamePlaceholder": {
        "en": "Tutor's full name",
        "ar": "الاسم الكامل لولي الأمر",
        "de": "Vollständiger Name des Vormunds",
        "it": "Nome completo del tutore",
        "es": "Nombre completo del tutor"
    },
    "tutorIDPlaceholder": {
        "en": "Upload ID (Front/Back)",
        "ar": "تحميل الهوية (الأمام/الخلف)",
        "de": "Ausweis hochladen (Vorder/Rückseite)",
        "it": "Carica ID (Fronte/Retro)",
        "es": "Subir DNI (Anverso/Reverso)"
    },
    "selectMember": {
        "en": "Select a member",
        "ar": "اختر عضواً",
        "de": "Mitglied auswählen",
        "it": "Seleziona un membro",
        "es": "Seleccionar un miembro"
    },
    "expense": {
        "en": "Expense",
        "ar": "مصروف",
        "de": "Ausgabe",
        "it": "Spesa",
        "es": "Gasto"
    },
    "type_invoice": {
        "en": "Invoice",
        "ar": "فاتورة",
        "de": "Rechnung",
        "it": "Fattura",
        "es": "Factura"
    },
    "type_payment": {
        "en": "Payment",
        "ar": "دفعة",
        "de": "Zahlung",
        "it": "Pagamento",
        "es": "Pago"
    },
    "type_quote": {
        "en": "Quote",
        "ar": "عرض سعر",
        "de": "Angebot",
        "it": "Preventivo",
        "es": "Presupuesto"
    },
    "type_credit_note": {
        "en": "Credit Note",
        "ar": "إشعار دائن",
        "de": "Gutschrift",
        "it": "Nota di credito",
        "es": "Nota de crédito"
    },
    "type_expense": {
        "en": "Expense",
        "ar": "مصروف",
        "de": "Ausgabe",
        "it": "Spesa",
        "es": "Gasto"
    },
    "companyDetails": {
        "en": "Company Details",
        "ar": "بيانات الشركة",
        "de": "Firmendetails",
        "it": "Dettagli azienda",
        "es": "Datos de la empresa"
    },
    "taxId": {
        "en": "Tax ID / ICE",
        "ar": "رقم الضريبة / ICE",
        "de": "Steuernummer / ICE",
        "it": "Partita IVA / ICE",
        "es": "NIF / ICE"
    },
    "legalAddress": {
        "en": "Registered Office Address",
        "ar": "عنوان المقر الاجتماعي",
        "de": "Sitz der Gesellschaft",
        "it": "Sede legale",
        "es": "Domicilio social"
    },
    "bankDetails": {
        "en": "Bank Details",
        "ar": "البيانات البنكية",
        "de": "Bankverbindung",
        "it": "Dati bancari",
        "es": "Datos bancarios"
    },
    "iban": {
        "en": "IBAN / RIB",
        "ar": "RIB / IBAN",
        "de": "IBAN",
        "it": "IBAN",
        "es": "IBAN"
    },
    "phone": {
        "en": "Phone",
        "ar": "الهاتف",
        "de": "Telefon",
        "it": "Telefono",
        "es": "Teléfono"
    },
    "whatsappAvailable": {
        "en": "Available on WhatsApp?",
        "ar": "متاح على واتساب؟",
        "de": "Auf WhatsApp verfügbar?",
        "it": "Disponibile su WhatsApp?",
        "es": "¿Disponible en WhatsApp?"
    },
    "whatsappHelp": {
        "en": "Indicates if this number is reachable via WhatsApp for exchanges and reminders.",
        "ar": "يشير إلى ما إذا كان هذا الرقم متاحاً عبر واتساب للتواصل والتذكيرات.",
        "de": "Zeigt an, ob diese Nummer über WhatsApp für Austausch und Erinnerungen erreichbar ist.",
        "it": "Indica se questo numero è raggiungibile via WhatsApp per scambi e promemoria.",
        "es": "Indica si este número es accesible vía WhatsApp para intercambios y recordatorios."
    },
    "companyPhone": {
        "en": "Company phone",
        "ar": "هاتف الشركة",
        "de": "Firmentelefon",
        "it": "Telefono aziendale",
        "es": "Teléfono de la empresa"
    },
    "registrationNumberPlaceholder": {
        "en": "Registration number",
        "ar": "رقم التسجيل",
        "de": "Registrierungsnummer",
        "it": "Numero di registrazione",
        "es": "Número de registro"
    },
    "taxIdPlaceholder": {
        "en": "ICE / SIREN / SIRET",
        "ar": "ICE / SIREN / SIRET",
        "de": "ICE / SIREN / SIRET",
        "it": "ICE / SIREN / SIRET",
        "es": "ICE / SIREN / SIRET"
    },
    "emailPlaceholder": {
        "en": "contact@company.com",
        "ar": "contact@entreprise.com",
        "de": "kontakt@firma.de",
        "it": "contatto@azienda.it",
        "es": "contacto@empresa.com"
    },
    "financeTableTiers": {
        "en": "Client / Supplier",
        "ar": "عميل / مورد",
        "de": "Kunde / Lieferant",
        "it": "Cliente / Fornitore",
        "es": "Cliente / Proveedor"
    },
    "noDescription": {
        "en": "No description",
        "ar": "بدون وصف",
        "de": "Keine Beschreibung",
        "it": "Nessuna descrizione",
        "es": "Sin descripción"
    },
    "recordedBy": {
        "en": "Recorded by",
        "ar": "سجل بواسطة",
        "de": "Erfasst von",
        "it": "Registrato da",
        "es": "Registrado por"
    },
    "updatedBy": {
        "en": "Updated by",
        "ar": "حدث بواسطة",
        "de": "Aktualisiert von",
        "it": "Aggiornato da",
        "es": "Actualizado por"
    },
    "createdAt": {
        "en": "Created on",
        "ar": "أنشئ في",
        "de": "Erstellt am",
        "it": "Creato il",
        "es": "Creado el"
    },
    "updatedAt": {
        "en": "Updated on",
        "ar": "حدث في",
        "de": "Aktualisiert am",
        "it": "Aggiornato il",
        "es": "Actualizado el"
    },
    "method": {
        "en": "Method",
        "ar": "الطريقة",
        "de": "Methode",
        "it": "Metodo",
        "es": "Método"
    },
    "search": {
        "en": "Search...",
        "ar": "بحث...",
        "de": "Suchen...",
        "it": "Cerca...",
        "es": "Buscar..."
    },
    "filterByDate": {
        "en": "Document date",
        "ar": "تاريخ الوثيقة",
        "de": "Belegdatum",
        "it": "Data documento",
        "es": "Fecha del documento"
    },
    "filterByAmount": {
        "en": "Amount",
        "ar": "المبلغ",
        "de": "Betrag",
        "it": "Importo",
        "es": "Importe"
    },
    "minAmount": {
        "en": "Min",
        "ar": "الحد الأدنى",
        "de": "Min",
        "it": "Min",
        "es": "Mín"
    },
    "maxAmount": {
        "en": "Max",
        "ar": "الحد الأقصى",
        "de": "Max",
        "it": "Max",
        "es": "Máx"
    },
    "allTiers": {
        "en": "All third parties",
        "ar": "جميع الأطراف",
        "de": "Alle Geschäftspartner",
        "it": "Tutti i terzi",
        "es": "Todos los terceros"
    },
    "physicalPerson": {
        "en": "Individual",
        "ar": "شخص طبيعي",
        "de": "Natürliche Person",
        "it": "Persona fisica",
        "es": "Persona física"
    },
    "legalPerson": {
        "en": "Professional / Company",
        "ar": "شخص اعتباري / شركة",
        "de": "Juristische Person / Firma",
        "it": "Persona giuridica / Azienda",
        "es": "Persona jurídica / Empresa"
    },
    "companyTypeNational": {
        "en": "National Company",
        "ar": "شركة وطنية",
        "de": "Nationale Gesellschaft",
        "it": "Società nazionale",
        "es": "Empresa nacional"
    },
    "companyTypeForeign": {
        "en": "Foreign Company",
        "ar": "شركة أجنبية",
        "de": "Ausländische Gesellschaft",
        "it": "Società estera",
        "es": "Empresa extranjera"
    },
    "country": {
        "en": "Country of registered office",
        "ar": "بلد المقر الاجتماعي",
        "de": "Land des Firmensitzes",
        "it": "Paese della sede legale",
        "es": "País del domicilio social"
    },
    "registrationNumber": {
        "en": "Registration number / SIRET",
        "ar": "رقم التسجيل / SIRET",
        "de": "Registrierungsnummer / SIRET",
        "it": "Numero di registrazione / SIRET",
        "es": "Número de registro / SIRET"
    },
    "vatNumber": {
        "en": "VAT number / ICE",
        "ar": "رقم TVA / ICE",
        "de": "USt-IdNr. / ICE",
        "it": "Partita IVA / ICE",
        "es": "Nº IVA / ICE"
    },
    "mandatoryField": {
        "en": "Required field",
        "ar": "حقل إلزامي",
        "de": "Pflichtfeld",
        "it": "Campo obbligatorio",
        "es": "Campo obligatorio"
    },
    "attachJustificatif": {
        "en": "Attach supporting document",
        "ar": "إرفاق المستند",
        "de": "Beleg anhängen",
        "it": "Allega giustificativo",
        "es": "Adjuntar justificante"
    },
    "justificatifHelp": {
        "en": "Supplier invoice, receipt, ticket or signed quote. This document will be archived with the transaction.",
        "ar": "فاتورة المورد، إيصال، تذكرة أو عرض موقع. سيتم أرشفة هذا المستند مع المعاملة.",
        "de": "Lieferantenrechnung, Quittung, Ticket oder unterzeichnetes Angebot. Dieses Dokument wird mit der Transaktion archiviert.",
        "it": "Fattura fornitore, ricevuta, biglietto o preventivo firmato. Questo documento sarà archiviato con la transazione.",
        "es": "Factura de proveedor, recibo, ticket o presupuesto firmado. Este documento se archivará con la transacción."
    },
    "categoryHelp": {
        "en": "Allows categorizing the operation for accounting and analysis.",
        "ar": "يسمح بتصنيف العملية للمحاسبة والتحليل.",
        "de": "Ermöglicht die Kategorisierung der Operation für Buchhaltung und Analyse.",
        "it": "Permette di classificare l'operazione per contabilità e analisi.",
        "es": "Permite clasificar la operación para contabilidad y análisis."
    },
    "horseHelp": {
        "en": "Link this operation to a specific horse for cost tracking.",
        "ar": "ربط هذه العملية بحصان معين لتتبع التكاليف.",
        "de": "Verknüpfen Sie diese Operation mit einem bestimmten Pferd zur Kostenverfolgung.",
        "it": "Collega questa operazione a un cavallo specifico per il tracciamento dei costi.",
        "es": "Vincula esta operación a un caballo específico para el seguimiento de costos."
    },
    "periodHelp": {
        "en": "Month and year concerned by this transaction (e.g., boarding).",
        "ar": "الشهر والسنة المعنيان بهذه المعاملة (مثال: الإيواء).",
        "de": "Monat und Jahr dieser Transaktion (z.B. Pension).",
        "it": "Mese e anno interessati da questa transazione (es. pensione).",
        "es": "Mes y año afectados por esta transacción (ej. pensión)."
    },
    "typeHelp": {
        "en": "Select the nature of the financial flow.",
        "ar": "اختر طبيعة التدفق المالي.",
        "de": "Wählen Sie die Art des Finanzflusses.",
        "it": "Seleziona la natura del flusso finanziario.",
        "es": "Seleccione la naturaleza del flujo financiero."
    },
    "amountHT": {
        "en": "Amount excl. tax",
        "ar": "المبلغ بدون ضريبة",
        "de": "Betrag exkl. MwSt.",
        "it": "Importo IVA esclusa",
        "es": "Importe sin impuestos"
    },
    "amountTVA": {
        "en": "VAT amount",
        "ar": "مبلغ TVA",
        "de": "MwSt-Betrag",
        "it": "Importo IVA",
        "es": "Importe IVA"
    },
    "amountTTC": {
        "en": "Total incl. tax",
        "ar": "المجموع مع الضريبة",
        "de": "Gesamtbetrag inkl. MwSt.",
        "it": "Totale IVA inclusa",
        "es": "Total con impuestos"
    },
    "unitPriceHT": {
        "en": "Unit price excl. tax",
        "ar": "السعر الوحدي بدون ضريبة",
        "de": "Einzelpreis exkl. MwSt.",
        "it": "Prezzo unitario IVA esclusa",
        "es": "Precio unitario sin impuestos"
    },
    "unitPriceTTC": {
        "en": "Unit price incl. tax",
        "ar": "السعر الوحدي مع الضريبة",
        "de": "Einzelpreis inkl. MwSt.",
        "it": "Prezzo unitario IVA inclusa",
        "es": "Precio unitario con impuestos"
    },
    "tvaRateHelp": {
        "en": "Applicable tax rate (0, 5, 10, 20...).",
        "ar": "معدل الضريبة المطبق (0، 5، 10، 20...).",
        "de": "Anwendbarer Steuersatz (0, 5, 10, 20...).",
        "it": "Aliquota fiscale applicabile (0, 5, 10, 20...).",
        "es": "Tipo impositivo aplicable (0, 5, 10, 20...)."
    },
}

print("Dictionnaire de traductions chargé avec", len(TRANSLATIONS), "entrées")
print("\nExemples:")
for key in list(TRANSLATIONS.keys())[:5]:
    print(f"  {key}:")
    for lang, trans in TRANSLATIONS[key].items():
        print(f"    {lang}: {trans}")
