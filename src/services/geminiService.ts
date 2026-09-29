import i18n from '../lib/i18n';

/**
 * BASE DE CONNAISSANCES OFFICIELLE DU CENTRE ÉQUESTRE DE SAFI (CES)
 * Fournie systématiquement à Google Gemini pour garantir des réponses exactes et logiques.
 */
export const CES_KNOWLEDGE_BASE = `
# CENTRE ÉQUESTRE DE SAFI (CES) — BASE OFFICIELLE ET VÉRIDIQUE

## 1. Identité & Emplacement
- Nom : Centre Équestre de Safi (CES).
- Statut : Établissement équestre de premier plan affilié à la Fédération Royale Marocaine des Sports Équestres (FRMSE).
- Emplacement : Route Côtière Sidi Bouzid, Safi, Maroc. Face à l'Océan Atlantique avec vue panoramique et accès aux pistes côtières et à la plage.
- Horaires d'ouverture :
  * Du Mardi au Dimanche : de 08h30 à 18h30 sans interruption.
  * Lundi : Jour de repos hebdomadaire pour les chevaux et le personnel (fermé au public).
- Coordonnées de contact :
  * Téléphone standard : +212 5 24 62 00 00
  * Téléphone mobile / WhatsApp : +212 6 00 00 00 00
  * Email : contact@ces-safi.ma
  * Site Web : Réservations et inscriptions directes via la plateforme.

## 2. Installations & Équipements
- Carrière olympique d'honneur : 80m x 50m en sable fibré Bordsol avec arrosage automatique et éclairage nocturne pour le saut d'obstacles (CSO) et le dressage.
- Manège couvert : 40m x 20m, tempéré, permettant l'équitation en toute saison et à l'abri des intempéries.
- Écuries modernes : 40 boxes individuels aérés (3,5m x 3,5m) avec litière premium dépoussiérée et abreuvoirs automatiques.
- Paddocks de détente : 6 paddocks en herbe et sable avec vue sur l'océan Atlantique pour les sorties quotidiennes.
- Club-House panoramique : Espace de détente avec terrasse vue mer, boissons fraîches, café, et vue directe sur la carrière.
- Soins & Sécurité : Douche équine avec sol amortissant antidérapant, sellerie sécurisée avec casiers privatifs, surveillance 24h/24.

## 3. Tarifs Officiels & Abonnements (Saison 2026)
- Séance Découverte / Évaluation : 300 MAD (45 minutes encadrées avec instructeur diplômé, prêt de la bombe homologuée, monture adaptée).
- Cours Collectif : 150 MAD par séance (groupes de 4 à 8 cavaliers de même niveau).
- Leçon Particulière / Coaching individuel : 250 MAD par séance (travail personnalisé, perfectionnement technique, obstacle ou dressage).
- Forfait Passion (Abonnement mensuel régulier) : 1 200 MAD / mois (4 séances mensuelles d'une heure, suivi des Galops, licence FRMSE incluse).
- Pass Famille : 1 200 MAD / mois (tarifs avantageux pour plusieurs membres d'une même famille).
- Pension Complète Propriétaire : 3 500 MAD / mois (box paillé quotidiennement, 3 repas floconnés équilibrés par jour + foin de luzerne à volonté, sortie quotidienne au paddock océan, accès libre à toutes les carrières et au manège, surveillance continue 24/7).
- Balades sur la Plage : Balades encadrées sur la plage et le littoral de Safi, ouvertes à tous niveaux sur réservation.

## 4. Enseignement Pédagogique & Degrés Officiels Faris (FRMSE)
- Au Maroc, le système officiel national de la Fédération Royale Marocaine des Sports Équestres (FRMSE) comprend 4 degrés : les **FARIS** du **Faris 1 au Faris 4** (le degré le plus élevé est le **Faris 4**) :
  * **Faris 1** : Initiation, équilibre et conduite au pas et au trot, soins élémentaires et pansage (dès 7 ans).
  * **Faris 2** : Direction, équilibre au galop, autonomie et sécurité en selle.
  * **Faris 3** : Maîtrise des transitions et des allures, sauts d'obstacles isolés, travail sur le plat (dès 10 ans).
  * **Faris 4** : **LE DEGRÉ LE PLUS ÉLEVÉ DU SYSTÈME FARIS !** Validation du brevet de cavalier complet, enchaînement d'un parcours de saut d'obstacles (CSO), reprise de dressage et accès officiel aux compétitions nationales de la FRMSE.
- RÈGLE FÉDÉRALE STRICTE : Contrairement au système français de la FFE (qui comporte 7 Galops), le cursus officiel marocain de la FRMSE s'arrête impérativement à **Faris 4**. Il n'existe pas de Faris 5, 6 ou 7.
- Randonnées et balades : Équitation de plein air le long des falaises et plages atlantiques de Safi.

## 5. Cavalerie (30 Chevaux et Poneys)
- Pur-sang Arabes : Noblesse, endurance, finesse et grande sensibilité.
- Barbes et Arabes-Barbes marocains : Chevaux traditionnels robustes, au pied très sûr, calmes et polyvalents.
- Selle Français : Puissance et agilité pour les cours d'obstacles et la compétition.
- Poneys D et poneys d'école : Dociles, affectueux et très patients avec les enfants débutants.
- Suivi sanitaire : Visites vétérinaires strictes, maréchalerie toutes les 6 semaines, vaccins et vermifuges à jour.
`;

/**
 * Récupère la clé Google Gemini stockée localement ou dans les variables d'environnement Vite.
 */
export function getStoredGeminiKey(): string {
  try {
    const local = localStorage.getItem('ces_gemini_api_key');
    if (local && local.trim().length > 15) {
      return local.trim();
    }
  } catch {
    // ignore
  }

  const envKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  if (envKey && typeof envKey === 'string' && envKey !== 'votre_gemini_api_key_ici' && envKey.trim().length > 15) {
    return envKey.trim();
  }

  return '';
}

/**
 * Teste une clé API Google Gemini directement auprès de l'API Google Generative Language.
 */
export async function testGeminiApiKey(apiKey: string): Promise<boolean> {
  const trimmed = apiKey.trim();
  if (!trimmed || trimmed.length < 15) {
    throw new Error("La clé API est trop courte. Veuillez saisir une clé Google Gemini valide.");
  }

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${trimmed}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: 'ping' }] }]
    })
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const msg = errData?.error?.message || `Erreur d'authentification Google (${res.status})`;
    throw new Error(msg);
  }

  return true;
}

/**
 * Sauvegarde la clé dans le localStorage et la synchronise avec le serveur.
 */
export async function saveGeminiKey(apiKey: string): Promise<{ success: boolean; message: string }> {
  const trimmed = apiKey.trim();
  await testGeminiApiKey(trimmed);

  try {
    localStorage.setItem('ces_gemini_api_key', trimmed);
  } catch (e) {
    console.warn("Impossible d'enregistrer la clé dans le localStorage:", e);
  }

  // Synchronisation avec le serveur pour mise à jour du fichier .env
  try {
    await fetch('/api/gemini/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: trimmed }),
    });
  } catch (e) {
    console.warn("Synchronisation serveur de la clé ignorée:", e);
  }

  return { success: true, message: "Clé Google Gemini validée et activée avec succès !" };
}

/**
 * Supprime la clé stockée.
 */
export function clearGeminiKey(): void {
  try {
    localStorage.removeItem('ces_gemini_api_key');
  } catch {}
}

/**
 * Vérifie l'état de la connexion Google Gemini (local ou serveur).
 */
export async function checkGeminiStatus(): Promise<{ configured: boolean; source: 'local' | 'server' | 'none'; model: string }> {
  const localKey = getStoredGeminiKey();
  if (localKey) {
    return { configured: true, source: 'local', model: 'gemini-flash-lite-latest' };
  }

  try {
    const res = await fetch('/api/gemini/status');
    if (res.ok) {
      const data = await res.json();
      if (data.configured) {
        return { configured: true, source: 'server', model: data.model || 'gemini-flash-lite-latest' };
      }
    }
  } catch {
    // ignore
  }

  return { configured: false, source: 'none', model: 'gemini-flash-lite-latest' };
}

/**
 * Fournit une réponse immédiate et détaillée sur le Centre Équestre de Safi
 * si aucune clé Gemini n'a encore été configurée.
 */
export function getSmartClubFallback(query: string): string | null {
  const q = query.toLowerCase();

  if (q.includes('tarif') || q.includes('prix') || q.includes('cout') || q.includes('coût') || q.includes('combien') || q.includes('payer')) {
    return `### 💰 Grille Tarifaire du Centre Équestre de Safi (2026)

- **Séance Découverte / Évaluation** : **300 MAD** (45 min encadrées, prêt du casque/bombe, cheval/poney adapté).
- **Cours Collectif** : **150 MAD** / séance (petits groupes de 4 à 8 cavaliers de même niveau).
- **Leçon Particulière** : **250 MAD** / séance (coaching personnalisé, travail à l'obstacle ou dressage).
- **Forfait Passion (Adhésion mensuelle)** : **1 200 MAD** / mois (4 séances de 1h, suivi galops, licence FRMSE incluse).
- **Pass Famille** : **1 200 MAD** / mois (formule économique pour plusieurs membres du foyer).
- **Pension Équine Complète** : **3 500 MAD** / mois (box paillé 3,5x3,5m, 3 repas floconnés + foin à volonté, sortie quotidienne paddock vue mer, accès illimité aux carrières et au manège).

*Pour réserver ou poser d'autres questions, n'hésitez pas à nous contacter au **+212 5 24 62 00 00**.*`;
  }

  // Salutations courantes
  if (/^(bonjour|bonsoir|salut|hello|coucou|hi|ahlan|salam)\b/i.test(q.trim())) {
    return `### 👋 Bonjour et bienvenue au Centre Équestre de Safi !

Je suis votre Guide Équestre Intelligent. Je suis à votre disposition pour vous renseigner et vous accompagner :
- 💰 **Nos tarifs et formules** (séance découverte, cours, abonnements)
- ⏰ **Nos horaires d'ouverture** (Mardi au Dimanche de 08h30 à 18h30)
- 🐎 **Nos 30 chevaux et poneys** (Pur-sang Arabes, Barbes, Selle Français)
- 🏖️ **Les balades au bord de l'océan Atlantique** sur la plage de Safi
- 🏡 **La pension complète pour propriétaires** (boxes spacieux, paddocks vue mer)

Comment puis-je vous aider aujourd'hui ?`;
  }

  if (q.includes('horaire') || q.includes('ouvert') || q.includes('ferme') || q.includes('fermé') || q.includes('heure') || /\b(jours?|jours d'ouverture|quel jour)\b/i.test(q)) {
    return `### ⏰ Horaires d'Ouverture du Centre Équestre de Safi

- **Mardi au Dimanche** : de **08h30 à 18h30** en continu.
- **Lundi** : **Fermé au public** (journée de repos obligatoire et de bien-être pour la cavalerie).

📍 **Adresse** : Route Côtière Sidi Bouzid, Safi (face à l'océan Atlantique).  
📞 **Téléphone** : **+212 5 24 62 00 00**`;
  }

  if (q.includes('cheval') || q.includes('chevaux') || q.includes('poney') || q.includes('cavalerie') || q.includes('race')) {
    return `### 🐎 La Cavalerie du Centre Équestre de Safi

Le club compte **30 chevaux et poneys** soigneusement dressés, calmes et généreux :
- **Pur-sang Arabes** : Noblesse, endurance, finesse et grande sensibilité pour le dressage et les balades côtières.
- **Barbes et Arabes-Barbes marocains** : Chevaux du patrimoine national, solides, au pied très sûr et d'une docilité remarquable.
- **Selle Français** : Chevaux d'école et de sport dotés d'excellentes aptitudes au saut d'obstacles (CSO).
- **Poneys D & Shetlans** : Compagnons affectueux, équilibrés et sécurisants pour le poney-club dès 4 ans.

Tous nos équidés bénéficient d'un suivi vétérinaire strict et d'un parage de maréchalerie toutes les 6 semaines.`;
  }

  if (q.includes('pension') || q.includes('box') || q.includes('propriétaire') || q.includes('proprietaire')) {
    return `### 🏡 Pension Équine Complète — 3 500 MAD / mois

Offrez à votre cheval un cadre d'exception face à l'océan :
- **Hébergement** : Grand box individuel (3,5m x 3,5m), paillé et nettoyé quotidiennement.
- **Alimentation haut de gamme** : 3 repas floconnés équilibrés par jour + foin de luzerne à volonté.
- **Détente & Bien-être** : Sortie quotidienne dans l'un de nos paddocks vue sur mer.
- **Installations** : Accès illimité à la carrière olympique en sable fibré (80x50m) et au manège couvert (40x20m).
- **Sécurité** : Équipe de palefreniers présente sur le site 24h/24 et 7j/7.`;
  }

  if (q.includes('balade') || q.includes('plage') || q.includes('promenade') || q.includes('mer') || q.includes('ocean') || q.includes('océan')) {
    return `### 🏖️ Balades Équestres sur la Plage & Littoral de Safi

Nous organisons des sorties inoubliables au bord de l'Océan Atlantique :
- **Pour tous niveaux** : Balades au pas pour débutants et familles, ou sorties sportives (trot et galop) sur le sable pour cavaliers confirmés.
- **Cadre** : Vue imprenable sur l'océan, grand air iodé et falaises de Safi.
- **Encadrement** : Accompagnateurs diplômés assurant une sécurité absolue.
- **Réservation** : Directement sur notre plateforme ou par téléphone au **+212 5 24 62 00 00**.`;
  }

  if (q.includes('galop') || q.includes('faris') || q.includes('examen') || q.includes('niveau') || q.includes('diplome')) {
    return `### 🏆 Degrés Officiels Faris de la FRMSE (Faris 1 à 4)

Au Maroc, le système officiel national de certification de la **FRMSE** (Fédération Royale Marocaine des Sports Équestres) comporte **4 degrés**, le niveau le plus élevé étant le **Faris 4** :

- **Faris 1** : Initiation, équilibre et conduite au pas et au trot, soins élémentaires du cheval (dès 7 ans).
- **Faris 2** : Direction, équilibre au galop, autonomie et sécurité en selle.
- **Faris 3** : Maîtrise des transitions et des allures, premiers sauts d'obstacles isolés (dès 10 ans).
- **Faris 4 (Niveau le plus élevé)** : Brevet de cavalier complet, enchaînement d'un parcours de CSO, reprise de dressage, accès officiel aux compétitions nationales de la FRMSE.

*Note : Contrairement au système français (qui comporte 7 Galops), le système officiel marocain de la FRMSE s'arrête strictement au **Faris 4**.*`;
  }

  if (q.includes('contact') || q.includes('telephone') || q.includes('téléphone') || q.includes('numero') || q.includes('numéro') || q.includes('adresse') || q.includes('ou se trouve') || q.includes('où')) {
    return `### 📍 Nous Contacter — Centre Équestre de Safi

- **Adresse** : Route Côtière Sidi Bouzid, Safi, Maroc.
- **Téléphone fixe** : **+212 5 24 62 00 00**
- **Mobile / WhatsApp** : **+212 6 00 00 00 00**
- **Email** : contact@ces-safi.ma
- **Horaires** : Du Mardi au Dimanche de 08h30 à 18h30 (fermé le Lundi).`;
  }

  return null;
}

/**
 * Appelle l'API Google Gemini directement via REST (secours navigateur / client-side).
 */
async function callGoogleDirect(
  contents: string | any[],
  apiKey: string,
  systemInstruction?: string,
  model = 'gemini-flash-lite-latest'
): Promise<string> {
  const formattedContents = typeof contents === 'string'
    ? [{ role: 'user', parts: [{ text: contents }] }]
    : contents.map(item => ({
        role: item.role === 'model' || item.role === 'assistant' ? 'model' : 'user',
        parts: Array.isArray(item.parts) ? item.parts : [{ text: item.content || item.parts?.text || '' }]
      }));

  const body: any = {
    contents: formattedContents,
  };

  if (systemInstruction) {
    body.system_instruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  // Modèles testés par ordre de priorité si 503 / 404
  const modelsToTry = [model, 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-flash-latest'];
  let lastError: any = null;

  for (const m of modelsToTry) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      } else {
        const errorData = await response.json().catch(() => ({}));
        lastError = new Error(errorData?.error?.message || `Erreur Google Generative Language : ${response.status}`);
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Erreur de génération Google Gemini");
}

/**
 * Appelle le proxy Gemini du serveur (/api/gemini) avec fallback direct Google REST si besoin.
 */
export async function callGeminiProxy(
  contents: string | any[],
  systemInstruction?: string,
  model: string = 'gemini-flash-lite-latest',
  userApiKey?: string
): Promise<string> {
  const activeKey = userApiKey || getStoredGeminiKey();

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (activeKey) {
    headers['x-gemini-key'] = activeKey;
  }

  const payload: any = {
    contents,
    systemInstruction,
    model: model || 'gemini-flash-lite-latest',
  };

  if (activeKey) {
    payload.apiKey = activeKey;
  }

  try {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      return data.text || '';
    }

    // Si le proxy renvoie une erreur (500, 503, 404) et que nous avons une clé locale
    if (activeKey) {
      return await callGoogleDirect(contents, activeKey, systemInstruction, model);
    }

    const error = await response.json().catch(() => ({ error: `Gemini API error: ${response.status}` }));
    throw new Error(error.error || `Erreur de communication : ${response.status}`);
  } catch (err: any) {
    // Si l'erreur provient de l'appel au serveur et qu'on a une clé valide, tentative directe
    if (activeKey && !err.message?.includes('Google Generative Language')) {
      return await callGoogleDirect(contents, activeKey, systemInstruction, model);
    }
    throw err;
  }
}

export async function translateConfig(config: any): Promise<any> {
  const languages = ['en', 'ar', 'es', 'de', 'it'];
  const translatableKeys = [
    'heroTitle', 'heroSlogan', 'heroDesc',
    'heritageTitle', 'heritageQuote', 'heritageDesc',
    'servicesTitle', 'teamDesc', 'cavalerieTitle', 'cavalerieDesc',
    'ctaTitle', 'ctaDesc', 'finalQuote', 'footerAddress', 'headerNotice',
    'facilitiesTitle', 'facility1Title', 'facility1Desc', 'facility2Title', 
    'facility2Desc', 'facility3Title', 'facility3Desc', 'logoUrl'
  ];

  for (let i = 1; i <= 4; i++) {
    translatableKeys.push(`service${i}Title`, `service${i}Desc`);
    translatableKeys.push(`value${i}Title`, `value${i}Desc`);
  }

  const updatedConfig = { ...config };
  const textsToTranslate: { key: string; text: string }[] = [];

  translatableKeys.forEach(key => {
    if (config[key] && typeof config[key] === 'string' && config[key].trim() !== '') {
      textsToTranslate.push({ key, text: config[key] });
    }
  });

  if (config.pricing && Array.isArray(config.pricing)) {
    config.pricing.forEach((item: any, idx: number) => {
      if (item.title) {
        textsToTranslate.push({ key: `pricing_${idx}_title`, text: item.title });
      }
    });
  }

  if (textsToTranslate.length === 0) return updatedConfig;

  try {
    const prompt = `
      You are a translation expert for an equestrian center web application.
      Translate the following French texts into these languages: English (en), Arabic (ar), Spanish (es), German (de), Italian (it).
      Maintain the same tone: elegant, professional, and passionate about horses.
      Return the result as a JSON object where each key is "originalKey_lang" and the value is the translation.
      Texts to translate: ${JSON.stringify(textsToTranslate)}
    `;

    const responseText = await callGeminiProxy(prompt);
    if (!responseText) return updatedConfig;
    const translations = JSON.parse(responseText.replace(/```json|```/g, ''));

    Object.entries(translations).forEach(([key, value]) => {
      if (key.startsWith('pricing_')) {
        const parts = key.split('_');
        const idx = parseInt(parts[1]);
        const lang = parts[3];
        if (!updatedConfig.pricing[idx].translations) updatedConfig.pricing[idx].translations = {};
        updatedConfig.pricing[idx].translations[lang] = value;
      } else {
        updatedConfig[key] = value;
      }
    });

    return updatedConfig;
  } catch (error) {
    console.error("Translation ERROR:", error);
    return updatedConfig;
  }
}

export async function summarizeHorseHealth(horseName: string, records: any[]): Promise<string> {
  if (!records || records.length === 0) return i18n.t('gemini.noRecentRecords');
  
  try {
    const prompt = `
      Analyse les dossiers médicaux suivants pour le cheval nommé "${horseName}".
      Fais un résumé court (3-4 phrases) et professionnel pour le soigneur.
      Identifie les points de vigilance s'il y en a.
      Dossiers: ${JSON.stringify(records)}
    `;

    const resultText = await callGeminiProxy(prompt);
    return resultText || i18n.t('gemini.generationError');
  } catch (error) {
    console.error("AI Health Summary ERROR:", error);
    return i18n.t('gemini.summaryError');
  }
}
