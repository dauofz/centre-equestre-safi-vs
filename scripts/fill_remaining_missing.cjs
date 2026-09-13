const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');
const LANGUAGES = ['fr', 'en', 'ar', 'de', 'es', 'it'];

// ─── 1. Add postalCode to members.json ───

const MEMBERS_POSTAL_CODE = {
  fr: { postalCode: 'Code postal' },
  en: { postalCode: 'Postal code' },
  ar: { postalCode: 'الرمز البريدي' },
  de: { postalCode: 'Postleitzahl' },
  es: { postalCode: 'Código postal' },
  it: { postalCode: 'Codice postale' },
};

console.log('═══ Adding postalCode to members.json ═══');
for (const lang of LANGUAGES) {
  const filePath = path.join(LOCALES_DIR, lang, 'members.json');
  if (!fs.existsSync(filePath)) {
    console.log(`  SKIP: ${filePath}`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  if (!data.postalCode) {
    data.postalCode = MEMBERS_POSTAL_CODE[lang]?.postalCode || MEMBERS_POSTAL_CODE.fr.postalCode;
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    console.log(`  ${lang}: +postalCode = "${data.postalCode}"`);
  } else {
    console.log(`  ${lang}: already exists`);
  }
}

// ─── 2. Add typeXxxHelp keys to common.json ───

const HELP_KEYS = {
  fr: {
    'modals.typeInvoiceHelp': 'Générer une facture pour un client ou une prestation.',
    'modals.typeQuoteHelp': 'Créer un devis à envoyer à un client.',
    'modals.typePaymentHelp': 'Enregistrer un encaissement ou un paiement reçu.',
    'modals.typeCreditNoteHelp': 'Émettre un avoir pour annuler ou corriger une transaction.',
    'modals.typeExpenseHelp': 'Enregistrer une dépense ou un achat.',
  },
  en: {
    'modals.typeInvoiceHelp': 'Generate an invoice for a client or service.',
    'modals.typeQuoteHelp': 'Create a quote to send to a client.',
    'modals.typePaymentHelp': 'Record a payment received.',
    'modals.typeCreditNoteHelp': 'Issue a credit note to cancel or correct a transaction.',
    'modals.typeExpenseHelp': 'Record an expense or purchase.',
  },
};

console.log('\n═══ Adding modals.typeXxxHelp to common.json ═══');
for (const lang of LANGUAGES) {
  const filePath = path.join(LOCALES_DIR, lang, 'common.json');
  if (!fs.existsSync(filePath)) {
    console.log(`  SKIP: ${filePath}`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  let added = 0;
  const keys = lang === 'en' ? HELP_KEYS.en : HELP_KEYS.fr;
  for (const [key, value] of Object.entries(keys)) {
    const parts = key.split('.');
    let current = data;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    const lastKey = parts[parts.length - 1];
    if (!(lastKey in current)) {
      current[lastKey] = value;
      added++;
    }
  }
  if (added > 0) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    console.log(`  ${lang}: +${added} keys`);
  } else {
    console.log(`  ${lang}: no new keys`);
  }
}

console.log('\n═══ Done! ═══');
