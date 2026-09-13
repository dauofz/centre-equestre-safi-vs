const fs = require('fs');
const path = require('path');

// ═══════════════════════════════════════════════════════════
// 1. DICTIONNAIRE DE TRADUCTION
// ═══════════════════════════════════════════════════════════
// Dictionnaire FR -> {en, es, de, it, ar} pour les termes courants
const DICT = {
  // Actions courantes
  "Ajouter": { en: "Add", es: "Añadir", de: "Hinzufügen", it: "Aggiungi", ar: "إضافة" },
  "Modifier": { en: "Edit", es: "Editar", de: "Bearbeiten", it: "Modifica", ar: "تعديل" },
  "Supprimer": { en: "Delete", es: "Eliminar", de: "Löschen", it: "Elimina", ar: "حذف" },
  "Enregistrer": { en: "Save", es: "Guardar", de: "Speichern", it: "Salva", ar: "حفظ" },
  "Annuler": { en: "Cancel", es: "Cancelar", de: "Abbrechen", it: "Annulla", ar: "إلغاء" },
  "Rechercher": { en: "Search", es: "Buscar", de: "Suchen", it: "Cerca", ar: "بحث" },
  "Fermer": { en: "Close", es: "Cerrar", de: "Schließen", it: "Chiudi", ar: "إغلاق" },
  "Ouvrir": { en: "Open", es: "Abrir", de: "Öffnen", it: "Apri", ar: "فتح" },
  "Afficher": { en: "Show", es: "Mostrar", de: "Anzeigen", it: "Mostra", ar: "عرض" },
  "Masquer": { en: "Hide", es: "Ocultar", de: "Verstecken", it: "Nascondi", ar: "إخفاء" },
  "Charger": { en: "Load", es: "Cargar", de: "Laden", it: "Carica", ar: "تحميل" },
  "Publier": { en: "Publish", es: "Publicar", de: "Veröffentlichen", it: "Pubblica", ar: "نشر" },
  "Exporter": { en: "Export", es: "Exportar", de: "Exportieren", it: "Esporta", ar: "تصدير" },
  "Importer": { en: "Import", es: "Importar", de: "Importieren", it: "Importa", ar: "استيراد" },
  "Valider": { en: "Validate", es: "Validar", de: "Bestätigen", it: "Convalida", ar: "تحقق" },
  "Confirmer": { en: "Confirm", es: "Confirmar", de: "Bestätigen", it: "Conferma", ar: "تأكيد" },
  "Continuer": { en: "Continue", es: "Continuar", de: "Fortfahren", it: "Continua", ar: "متابعة" },
  "Précédent": { en: "Previous", es: "Anterior", de: "Zurück", it: "Precedente", ar: "السابق" },
  "Suivant": { en: "Next", es: "Siguiente", de: "Weiter", it: "Successivo", ar: "التالي" },
  "Retour": { en: "Back", es: "Volver", de: "Zurück", it: "Indietro", ar: "رجوع" },
  "Réessayer": { en: "Retry", es: "Reintentar", de: "Wiederholen", it: "Riprova", ar: "إعادة المحاولة" },
  
  // Noms communs
  "Cheval": { en: "Horse", es: "Caballo", de: "Pferd", it: "Cavallo", ar: "حصان" },
  "Chevaux": { en: "Horses", es: "Caballos", de: "Pferde", it: "Cavalli", ar: "خيول" },
  "Cavalier": { en: "Rider", es: "Jinete", de: "Reiter", it: "Cavaliere", ar: "فارس" },
  "Cavaliers": { en: "Riders", es: "Jinetes", de: "Reiter", it: "Cavalieri", ar: "فرسان" },
  "Membre": { en: "Member", es: "Miembro", de: "Mitglied", it: "Membro", ar: "عضو" },
  "Membres": { en: "Members", es: "Miembros", de: "Mitglieder", it: "Membri", ar: "أعضاء" },
  "Moniteur": { en: "Instructor", es: "Instructor", de: "Reitlehrer", it: "Istruttore", ar: "مدرب" },
  "Séance": { en: "Session", es: "Sesión", de: "Sitzung", it: "Sessione", ar: "جلسة" },
  "Cours": { en: "Lesson", es: "Lección", de: "Unterricht", it: "Lezione", ar: "درس" },
  "Planning": { en: "Schedule", es: "Horario", de: "Planung", it: "Pianificazione", ar: "جدول" },
  "Stock": { en: "Stock", es: "Stock", de: "Lager", it: "Scorta", ar: "مخزون" },
  "Finance": { en: "Finance", es: "Finanza", de: "Finanzen", it: "Finanza", ar: "المالية" },
  "Paiement": { en: "Payment", es: "Pago", de: "Zahlung", it: "Pagamento", ar: "دفع" },
  "Facture": { en: "Invoice", es: "Factura", de: "Rechnung", it: "Fattura", ar: "فاتورة" },
  "Rôle": { en: "Role", es: "Rol", de: "Rolle", it: "Ruolo", ar: "دور" },
  "Rôles": { en: "Roles", es: "Roles", de: "Rollen", it: "Ruoli", ar: "أدوار" },
  "Statut": { en: "Status", es: "Estado", de: "Status", it: "Stato", ar: "حالة" },
  "Type": { en: "Type", es: "Tipo", de: "Typ", it: "Tipo", ar: "نوع" },
  "Date": { en: "Date", es: "Fecha", de: "Datum", it: "Data", ar: "تاريخ" },
  "Montant": { en: "Amount", es: "Importe", de: "Betrag", it: "Importo", ar: "مبلغ" },
  "Total": { en: "Total", es: "Total", de: "Gesamt", it: "Totale", ar: "المجموع" },
  "Nom": { en: "Name", es: "Nombre", de: "Name", it: "Nome", ar: "اسم" },
  "Adresse": { en: "Address", es: "Dirección", de: "Adresse", it: "Indirizzo", ar: "عنوان" },
  "Email": { en: "Email", es: "Email", de: "E-Mail", it: "Email", ar: "البريد الإلكتروني" },
  "Téléphone": { en: "Phone", es: "Teléfono", de: "Telefon", it: "Telefono", ar: "هاتف" },
  "Description": { en: "Description", es: "Descripción", de: "Beschreibung", it: "Descrizione", ar: "وصف" },
  "Commentaire": { en: "Comment", es: "Comentario", de: "Kommentar", it: "Commento", ar: "تعليق" },
  "Note": { en: "Note", es: "Nota", de: "Notiz", it: "Nota", ar: "ملاحظة" },
  "Erreur": { en: "Error", es: "Error", de: "Fehler", it: "Errore", ar: "خطأ" },
  "Succès": { en: "Success", es: "Éxito", de: "Erfolg", it: "Successo", ar: "نجاح" },
  "Alerte": { en: "Alert", es: "Alerta", de: "Alarm", it: "Allarme", ar: "تنبيه" },
  "Information": { en: "Information", es: "Información", de: "Information", it: "Informazione", ar: "معلومات" },
  "Confirmation": { en: "Confirmation", es: "Confirmación", de: "Bestätigung", it: "Conferma", ar: "تأكيد" },
  "Option": { en: "Option", es: "Opción", de: "Option", it: "Opzione", ar: "خيار" },
  "Paramètre": { en: "Setting", es: "Ajuste", de: "Einstellung", it: "Impostazione", ar: "إعداد" },
  "Paramètres": { en: "Settings", es: "Ajustes", de: "Einstellungen", it: "Impostazioni", ar: "إعدادات" },
  "Configuration": { en: "Configuration", es: "Configuración", de: "Konfiguration", it: "Configurazione", ar: "تكوين" },
  "Administration": { en: "Administration", es: "Administración", de: "Verwaltung", it: "Amministrazione", ar: "إدارة" },
  "Dashboard": { en: "Dashboard", es: "Panel", de: "Dashboard", it: "Dashboard", ar: "لوحة القيادة" },
  "Tableau de bord": { en: "Dashboard", es: "Panel de control", de: "Dashboard", it: "Cruscotto", ar: "لوحة القيادة" },
  "Rapport": { en: "Report", es: "Informe", de: "Bericht", it: "Rapporto", ar: "تقرير" },
  "Filtre": { en: "Filter", es: "Filtro", de: "Filter", it: "Filtro", ar: "فلتر" },
  "Trier": { en: "Sort", es: "Ordenar", de: "Sortieren", it: "Ordina", ar: "ترتيب" },
  "Action": { en: "Action", es: "Acción", de: "Aktion", it: "Azione", ar: "إجراء" },
  "Profil": { en: "Profile", es: "Perfil", de: "Profil", it: "Profilo", ar: "ملف شخصي" },
  "Accès": { en: "Access", es: "Acceso", de: "Zugang", it: "Accesso", ar: "وصول" },
  "Sécurité": { en: "Security", es: "Seguridad", de: "Sicherheit", it: "Sicurezza", ar: "أمان" },
  "Langue": { en: "Language", es: "Idioma", de: "Sprache", it: "Lingua", ar: "اللغة" },
  "Notification": { en: "Notification", es: "Notificación", de: "Benachrichtigung", it: "Notifica", ar: "إشعار" },
  "Message": { en: "Message", es: "Mensaje", de: "Nachricht", it: "Messaggio", ar: "رسالة" },
  "Aide": { en: "Help", es: "Ayuda", de: "Hilfe", it: "Aiuto", ar: "مساعدة" },
  "À propos": { en: "About", es: "Acerca de", de: "Über", it: "Informazioni", ar: "حول" },
  "Bienvenue": { en: "Welcome", es: "Bienvenido", de: "Willkommen", it: "Benvenuto", ar: "مرحباً" },
  
  // Équitation
  "Galop": { en: "Galop", es: "Galope", de: "Galopp", it: "Galoppo", ar: "غالوب" },
  "Galops": { en: "Galops", es: "Galopes", de: "Galopp", it: "Galoppi", ar: "غالوبات" },
  "Dressage": { en: "Dressage", es: "Doma", de: "Dressur", it: "Dressage", ar: "ترويض" },
  "Obstacle": { en: "Jumping", es: "Salto", de: "Springen", it: "Salto", ar: "قفز" },
  "Cross": { en: "Cross", es: "Cross", de: "Cross", it: "Cross", ar: "كروس" },
  "Longe": { en: "Longe", es: "Longe", de: "Longe", it: "Longe", ar: "حبل طويل" },
  "CSO": { en: "CSO", es: "CSO", de: "CSO", it: "CSO", ar: "قفز الحواجز" },
  "Pansage": { en: "Grooming", es: "Aseo", de: "Pflege", it: "Toelettatura", ar: "عناية" },
  "Alimentation": { en: "Feeding", es: "Alimentación", de: "Fütterung", it: "Alimentazione", ar: "تغذية" },
  "Santé": { en: "Health", es: "Salud", de: "Gesundheit", it: "Salute", ar: "صحة" },
  "Soins": { en: "Care", es: "Cuidados", de: "Pflege", it: "Cure", ar: "رعاية" },
  "Vermifuge": { en: "Deworming", es: "Desparasitante", de: "Entwurmung", it: "Sverminazione", ar: "مضاد للديدان" },
  "Vaccin": { en: "Vaccine", es: "Vacuna", de: "Impfung", it: "Vaccino", ar: "لقاح" },
  "Vétérinaire": { en: "Veterinarian", es: "Veterinario", de: "Tierarzt", it: "Veterinario", ar: "طبيب بيطري" },
  "Maréchalerie": { en: "Farriery", es: "Herraje", de: "Hufbeschlag", it: "Mascalcia", ar: "تطبيب حوافر" },
  "Ferrure": { en: "Shoeing", es: "Herradura", de: "Hufbeschlag", it: "Ferratura", ar: "تحديد" },
  "Pension": { en: "Boarding", es: "Pensión", de: "Pension", it: "Pensione", ar: "إقامة" },
  
  // Temps
  "Aujourd'hui": { en: "Today", es: "Hoy", de: "Heute", it: "Oggi", ar: "اليوم" },
  "Hier": { en: "Yesterday", es: "Ayer", de: "Gestern", it: "Ieri", ar: "أمس" },
  "Demain": { en: "Tomorrow", es: "Mañana", de: "Morgen", it: "Domani", ar: "غداً" },
  "Matin": { en: "Morning", es: "Mañana", de: "Morgen", it: "Mattina", ar: "صباح" },
  "Midi": { en: "Noon", es: "Mediodía", de: "Mittag", it: "Mezzogiorno", ar: "ظهر" },
  "Soir": { en: "Evening", es: "Tarde", de: "Abend", it: "Sera", ar: "مساء" },
  "Semaine": { en: "Week", es: "Semana", de: "Woche", it: "Settimana", ar: "أسبوع" },
  "Mois": { en: "Month", es: "Mes", de: "Monat", it: "Mese", ar: "شهر" },
  "Année": { en: "Year", es: "Año", de: "Jahr", it: "Anno", ar: "سنة" },
  "Jour": { en: "Day", es: "Día", de: "Tag", it: "Giorno", ar: "يوم" },
  "Heure": { en: "Hour", es: "Hora", de: "Stunde", it: "Ora", ar: "ساعة" },
  "Minute": { en: "Minute", es: "Minuto", de: "Minute", it: "Minuto", ar: "دقيقة" },
  
  // Adjectifs courants
  "Actif": { en: "Active", es: "Activo", de: "Aktiv", it: "Attivo", ar: "نشط" },
  "Inactif": { en: "Inactive", es: "Inactivo", de: "Inaktiv", it: "Inattivo", ar: "غير نشط" },
  "Payé": { en: "Paid", es: "Pagado", de: "Bezahlt", it: "Pagato", ar: "مدفوع" },
  "En attente": { en: "Pending", es: "Pendiente", de: "Ausstehend", it: "In attesa", ar: "قيد الانتظار" },
  "Impayé": { en: "Unpaid", es: "Impagado", de: "Unbezahlt", it: "Non pagato", ar: "غير مدفوع" },
  "Remboursé": { en: "Refunded", es: "Reembolsado", de: "Erstattet", it: "Rimborsato", ar: "مسترد" },
  "Complet": { en: "Full", es: "Completo", de: "Voll", it: "Completo", ar: "كامل" },
  "Disponible": { en: "Available", es: "Disponible", de: "Verfügbar", it: "Disponibile", ar: "متاح" },
  "Réservé": { en: "Booked", es: "Reservado", de: "Gebucht", it: "Prenotato", ar: "محجوز" },
  "Privé": { en: "Private", es: "Privado", de: "Privat", it: "Privato", ar: "خاص" },
  "Public": { en: "Public", es: "Público", de: "Öffentlich", it: "Pubblico", ar: "عام" },
  "Visible": { en: "Visible", es: "Visible", de: "Sichtbar", it: "Visibile", ar: "مرئي" },
  "Archivé": { en: "Archived", es: "Archivado", de: "Archiviert", it: "Archiviato", ar: "مؤرشف" },
  "Validé": { en: "Validated", es: "Validado", de: "Bestätigt", it: "Convalidato", ar: "مؤكد" },
  "Expiré": { en: "Expired", es: "Expirado", de: "Abgelaufen", it: "Scaduto", ar: "منتهي الصلاحية" },
  
  // Prépositions diverses
  "par": { en: "by", es: "por", de: "von", it: "da", ar: "بواسطة" },
  "pour": { en: "for", es: "para", de: "für", it: "per", ar: "لـ" },
  "avec": { en: "with", es: "con", de: "mit", it: "con", ar: "مع" },
  "sans": { en: "without", es: "sin", de: "ohne", it: "senza", ar: "بدون" },
  "et": { en: "and", es: "y", de: "und", it: "e", ar: "و" },
  "ou": { en: "or", es: "o", de: "oder", it: "o", ar: "أو" },
  "de": { en: "of", es: "de", de: "von", it: "di", ar: "من" },
  "à": { en: "at", es: "a", de: "am", it: "a", ar: "في" },
};

// ═══════════════════════════════════════════════════════════
// 2. COLLECT t() CALLS FROM SOURCE CODE
// ═══════════════════════════════════════════════════════════
const files = [];
function walk(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') walk(full);
      else if (e.isFile() && (e.name.endsWith('.ts') || e.name.endsWith('.tsx')) && !e.name.endsWith('.d.ts')) files.push(full);
    }
  } catch(e) {}
}
walk('./src');

const usedKeys = new Set();
const regex = /\bt\(['"`]([^'"`]+)['"`]/g;
for (const file of files) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    let m;
    while ((m = regex.exec(content)) !== null) {
      const key = m[1].trim();
      if (!key.includes('\n') && !key.includes('\r') && !key.includes(':') && !key.includes(' ')) {
        usedKeys.add(key);
      }
    }
  } catch(e) {}
}

console.log(`Found ${usedKeys.size} unique t() keys in source code`);

// ═══════════════════════════════════════════════════════════
// 3. LOAD FR REFERENCE AND TARGET LANGUAGE FILES
// ═══════════════════════════════════════════════════════════
const targetLangs = ['en', 'es', 'de', 'it', 'ar'];

function flattenKeys(obj, prefix, result) {
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? prefix + '.' + k : k;
    result.push(fullKey);
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) flattenKeys(v, fullKey, result);
  }
}

function getValue(obj, keyPath) {
  const parts = keyPath.split('.');
  let current = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return undefined;
    }
  }
  return current;
}

function setValue(obj, keyPath, value) {
  const parts = keyPath.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!(parts[i] in current) || typeof current[parts[i]] !== 'object') {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
}

// Load FR common.json as reference
const frCommon = JSON.parse(fs.readFileSync('public/locales/fr/common.json', 'utf8'));
const frKeys = [];
flattenKeys(frCommon, '', frKeys);
const frKeySet = new Set(frKeys);

// ═══════════════════════════════════════════════════════════
// 4. TRANSLATION FUNCTION
// ═══════════════════════════════════════════════════════════
function translateText(frText, lang) {
  if (!frText || typeof frText !== 'string') return frText;
  if (frText.startsWith('{{')) return frText; // template variable, keep as-is
  
  let result = frText;
  
  // Try full phrase match first
  if (DICT[frText] && DICT[frText][lang]) {
    return DICT[frText][lang];
  }
  
  // Try word-by-word replacement for simple phrases
  // Sort by length (longest first) to match multi-word phrases before single words
  const dictEntries = Object.entries(DICT)
    .filter(([, v]) => v[lang])
    .sort((a, b) => b[0].length - a[0].length);
  
  for (const [frWord, translations] of dictEntries) {
    const escaped = frWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp('\\b' + escaped + '\\b', 'gi');
    if (regex.test(result)) {
      result = result.replace(regex, translations[lang]);
    }
  }
  
  return result;
}

// ═══════════════════════════════════════════════════════════
// 5. PROCESS EACH LANGUAGE
// ═══════════════════════════════════════════════════════════
for (const lang of targetLangs) {
  console.log(`\n--- Processing ${lang} ---`);
  const filePath = `public/locales/${lang}/common.json`;
  const target = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const targetKeys = [];
  flattenKeys(target, '', targetKeys);
  const targetKeySet = new Set(targetKeys);
  
  // Find keys that are:
  // 1. Called by t() in the code
  // 2. Exist in FR
  // 3. Missing from target language
  const toTranslate = [...usedKeys].filter(k => 
    frKeySet.has(k) && !targetKeySet.has(k)
  );
  
  console.log(`  Keys to translate: ${toTranslate.length} (out of ${usedKeys.size} used keys)`);
  
  let added = 0;
  for (const key of toTranslate) {
    const frValue = getValue(frCommon, key);
    if (frValue === undefined) continue;
    if (typeof frValue === 'object') {
      // Copy nested objects recursively
      setValue(target, key, JSON.parse(JSON.stringify(frValue)));
      added++;
    } else {
      const translated = translateText(String(frValue), lang);
      setValue(target, key, translated);
      added++;
    }
  }
  
  console.log(`  Actually added: ${added} keys`);
  
  // Write back
  fs.writeFileSync(filePath, JSON.stringify(target, null, 2) + '\n', 'utf8');
}

// ═══════════════════════════════════════════════════════════
// 6. SUMMARY
// ═══════════════════════════════════════════════════════════
console.log('\n═══════════════════════════════════════════════');
console.log('  RÉSUMÉ DES TRADUCTIONS');
console.log('═══════════════════════════════════════════════');

for (const lang of targetLangs) {
  const filePath = `public/locales/${lang}/common.json`;
  const result = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const keys = [];
  flattenKeys(result, '', keys);
  console.log(`${lang}: ${keys.length} keys total in common.json`);
}

console.log('\n✅ Traduction terminée');
