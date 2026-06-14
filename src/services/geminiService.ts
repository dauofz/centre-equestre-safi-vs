import i18n from '../lib/i18n';

async function callGeminiProxy(contents: string, systemInstruction?: string, model?: string): Promise<string> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents, systemInstruction, model: model || 'gemini-2.0-flash' }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return data.text || '';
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
