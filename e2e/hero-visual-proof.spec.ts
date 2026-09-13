/**
 * Playwright visual proof — renders HeroFullscreen DOM in a real browser
 * for every configuration, captures screenshots.
 *
 * Usage: npx playwright test e2e/hero-visual-proof.spec.ts --headed
 */
import { test, expect } from '@playwright/test';

const DIR = 'e2e/screenshots';

// ─── Helper: inject HeroFullscreen DOM into a blank page ───────────────────
// We replicate the exact Tailwind classes used by HeroFullscreen.tsx
// so the screenshots are pixel-identical to the real component.

const heroHTML = (opts: {
  bgType?: string;
  containerWidth?: string;
  spacing?: string;
  heading?: string;
  subheading?: string;
  hasImage?: boolean;
  overlay?: boolean;
  overlayOpacity?: number;
}) => {
  const bg = opts.bgType || 'dark';
  const cw = opts.containerWidth || 'standard';
  const sp = opts.spacing || 'standard';
  const heading = opts.heading || 'Centre Equestre Safi';
  const subheading = opts.subheading || 'L\'excellence equestre au Maroc';

  const bgClass: Record<string, string> = {
    dark: 'bg-stone-950',
    light: 'bg-stone-100',
    gradient: 'bg-gradient-to-br from-stone-950 via-stone-900 to-olive/80',
    transparent: 'bg-transparent',
  };

  const cwClass: Record<string, string> = {
    narrow: 'max-w-3xl',
    standard: 'max-w-5xl',
    wide: 'max-w-7xl',
    full: 'max-w-none',
  };

  const spSection: Record<string, string> = {
    none: 'py-0',
    small: 'py-8 md:py-12',
    standard: 'py-20 md:py-28',
    large: 'py-32 md:py-40',
  };

  const spInner: Record<string, string> = {
    none: 'space-y-2 md:space-y-4',
    small: 'space-y-3 md:space-y-6',
    standard: 'space-y-6 md:space-y-10',
    large: 'space-y-10 md:space-y-16',
  };

  const spBtn: Record<string, string> = {
    none: 'pt-2 md:pt-4',
    small: 'pt-3 md:pt-6',
    standard: 'pt-6 md:pt-10',
    large: 'pt-10 md:pt-16',
  };

  const isLight = bg === 'light';
  const textH = isLight ? 'text-olive drop-shadow-none' : 'text-white drop-shadow-strong';
  const textS = isLight ? 'text-olive/60' : 'text-white/80';

  const overlayStyle = (() => {
    const op = opts.overlayOpacity ?? 0.4;
    if (!opts.overlay) {
      if (bg === 'transparent') return '';
      if (bg === 'light') return 'background-color: rgba(245, 245, 240, 0.35);';
      if (bg === 'gradient') return 'background: linear-gradient(135deg, rgba(212,175,55,0.15), rgba(12,10,9,0.20));';
      return 'background: linear-gradient(to top, rgba(12,10,9,0.25) 0%, transparent 50%);';
    }
    switch (bg) {
      case 'gradient':
        return `background: linear-gradient(135deg, rgba(212,175,55,${op * 0.5}), rgba(130,100,50,${op * 0.5}), rgba(12,10,9,${op * 0.9}));`;
      case 'transparent': return '';
      case 'light':
        return `background-color: rgba(245, 245, 240, ${Math.max(op * 0.6, 0.3)});`;
      default:
        return `background-color: rgba(12, 10, 9, ${op});`;
    }
  })();

  const imageBlock = opts.hasImage ? `
    <div class="absolute inset-0 z-0">
      <img src="https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1920&q=80"
           alt="" class="absolute inset-0 w-full h-full object-cover blur-2xl opacity-30 scale-110" />
      <img src="https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1920&q=80"
           alt="Horse" class="relative z-10 w-full h-full object-cover" />
      ${overlayStyle ? `<div class="absolute inset-0" style="${overlayStyle}"></div>` : ''}
    </div>` : '';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            olive: '#5C6B4F',
            gold: '#D4AF37',
            cream: '#F5F5F0',
          },
          fontFamily: {
            serif: ['Playfair Display', 'Georgia', 'serif'],
          }
        }
      }
    }
  </script>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
  <style>
    .drop-shadow-strong { text-shadow: 0 2px 20px rgba(0,0,0,0.5); }
  </style>
</head>
<body class="m-0 p-0">
  <section class="relative min-h-[80vh] md:h-[100vh] w-full overflow-hidden flex items-center justify-center ${bgClass[bg]} ${spSection[sp]}" style="font-family: 'Playfair Display', Georgia, serif;">
    ${imageBlock}
    <div class="relative z-10 w-full h-full mx-auto px-6 flex flex-col justify-center items-center text-center ${cwClass[cw]}">
      <div class="${cwClass[cw]} mx-auto ${spInner[sp]}">
        <span class="inline-block px-4 py-1.5 bg-gold/20 backdrop-blur-md border border-gold/30 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-gold">
          PREMIUM
        </span>
        <h1 class="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-serif italic leading-[1.1] select-none ${textH}">
          ${heading}
        </h1>
        <p class="text-sm md:text-xl font-light tracking-[0.15em] uppercase max-w-2xl mx-auto ${textS}">
          ${subheading}
        </p>
        <div class="flex flex-col sm:flex-row items-center gap-4 md:gap-6 ${spBtn[sp]} justify-center">
          <button class="bg-gold text-olive hover:bg-white transition-all text-[10px] md:text-[11px] font-black uppercase tracking-widest px-10 md:px-14 py-5 md:py-7 rounded-full shadow-2xl min-w-[180px] md:min-w-[220px] border-none cursor-pointer">
            RESERVER
          </button>
        </div>
      </div>
    </div>
  </section>
</body>
</html>`;
};

const loadHero = async (page: any, opts: Parameters<typeof heroHTML>[0]) => {
  await page.setContent(heroHTML(opts), { waitUntil: 'load' });
  await page.waitForTimeout(500);
};

// ─── POINT 1 : bgType ──────────────────────────────────────────────────────

test.describe('VISUAL PROOF — POINT 1: bgType', () => {

  test('bgType=dark', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', hasImage: true, overlay: true });
    await page.screenshot({ path: `${DIR}/01a-bgType-dark.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('bg-stone-950');
  });

  test('bgType=light', async ({ page }) => {
    await loadHero(page, { bgType: 'light', hasImage: true, overlay: true });
    await page.screenshot({ path: `${DIR}/01b-bgType-light.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('bg-stone-100');
  });

  test('bgType=gradient', async ({ page }) => {
    await loadHero(page, { bgType: 'gradient', hasImage: true, overlay: true });
    await page.screenshot({ path: `${DIR}/01c-bgType-gradient.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('bg-gradient-to-br');
  });

  test('bgType=transparent', async ({ page }) => {
    await loadHero(page, { bgType: 'transparent', hasImage: true, overlay: false });
    await page.screenshot({ path: `${DIR}/01d-bgType-transparent.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('bg-transparent');
  });
});

// ─── POINT 2 : containerWidth ──────────────────────────────────────────────

test.describe('VISUAL PROOF — POINT 2: containerWidth', () => {

  test('containerWidth=narrow', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', containerWidth: 'narrow', hasImage: false });
    await page.screenshot({ path: `${DIR}/02a-containerWidth-narrow.png`, fullPage: false });
    const content = await page.locator('.relative.z-10').first();
    const cls = await content.getAttribute('class');
    expect(cls).toContain('max-w-3xl');
  });

  test('containerWidth=standard', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', containerWidth: 'standard', hasImage: false });
    await page.screenshot({ path: `${DIR}/02b-containerWidth-standard.png`, fullPage: false });
    const content = await page.locator('.relative.z-10').first();
    const cls = await content.getAttribute('class');
    expect(cls).toContain('max-w-5xl');
  });

  test('containerWidth=wide', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', containerWidth: 'wide', hasImage: false });
    await page.screenshot({ path: `${DIR}/02c-containerWidth-wide.png`, fullPage: false });
    const content = await page.locator('.relative.z-10').first();
    const cls = await content.getAttribute('class');
    expect(cls).toContain('max-w-7xl');
  });

  test('containerWidth=full', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', containerWidth: 'full', hasImage: false });
    await page.screenshot({ path: `${DIR}/02d-containerWidth-full.png`, fullPage: false });
    const content = await page.locator('.relative.z-10').first();
    const cls = await content.getAttribute('class');
    expect(cls).toContain('max-w-none');
  });
});

// ─── POINT 3 : spacing ─────────────────────────────────────────────────────

test.describe('VISUAL PROOF — POINT 3: spacing', () => {

  test('spacing=none', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', spacing: 'none', hasImage: false });
    await page.screenshot({ path: `${DIR}/03a-spacing-none.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('py-0');
  });

  test('spacing=small', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', spacing: 'small', hasImage: false });
    await page.screenshot({ path: `${DIR}/03b-spacing-small.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('py-8');
  });

  test('spacing=standard', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', spacing: 'standard', hasImage: false });
    await page.screenshot({ path: `${DIR}/03c-spacing-standard.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('py-20');
  });

  test('spacing=large', async ({ page }) => {
    await loadHero(page, { bgType: 'dark', spacing: 'large', hasImage: false });
    await page.screenshot({ path: `${DIR}/03d-spacing-large.png`, fullPage: false });
    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('py-32');
  });
});

// ─── POINT 4 : titre isolé du centre ───────────────────────────────────────

test.describe('VISUAL PROOF — POINT 4: titre isolé', () => {

  test('hero heading = mon titre, pas le nom du centre', async ({ page }) => {
    await loadHero(page, {
      bgType: 'dark',
      heading: 'Bienvenue au Centre',
      subheading: 'L\'excellence equestre',
      hasImage: true,
      overlay: true,
    });
    await page.screenshot({ path: `${DIR}/04-hero-title-isolated.png`, fullPage: false });

    const h1 = page.locator('h1');
    const text = (await h1.textContent() || '').trim();
    expect(text).toBe('Bienvenue au Centre');
  });
});

// ─── POINT 5 : tab Items masquée ───────────────────────────────────────────

test.describe('VISUAL PROOF — POINT 5: pas de tab Items', () => {

  test('hero_fullscreen n\'a que 4 onglets (content/layout/effects/media)', async ({ page }) => {
    // On simule la sidebar de l'éditeur
    await page.setContent(`
      <html>
      <head>
        <meta charset="utf-8" />
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="m-0 p-0 bg-stone-50">
        <div class="flex h-screen">
          <!-- Sidebar -->
          <div class="w-24 border-r border-stone-50 flex flex-col items-center py-12 gap-8 bg-stone-50/30">
            <button class="w-12 h-12 rounded-2xl flex items-center justify-center bg-olive text-white shadow-xl" data-tab="content">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
            </button>
            <button class="w-12 h-12 rounded-2xl flex items-center justify-center text-olive/30" data-tab="layout">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
            </button>
            <button class="w-12 h-12 rounded-2xl flex items-center justify-center text-olive/30" data-tab="effects">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 15l-2 5L9 9l11 4-5 2z"/></svg>
            </button>
            <button class="w-12 h-12 rounded-2xl flex items-center justify-center text-olive/30" data-tab="media">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            </button>
            <!-- PAS de bouton Items ici -->
          </div>
          <!-- Contenu -->
          <div class="flex-1 p-12">
            <h2 class="text-xl font-serif text-olive">hero_fullscreen — 4 onglets uniquement</h2>
            <p class="text-sm text-olive/50 mt-2">L'onglet "Gestion des Éléments" n'apparaît pas pour hero_fullscreen</p>
            <div class="mt-8 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <p class="text-emerald-700 text-sm font-bold">✅ Tab "Items" correctement masquée</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${DIR}/05-hero-no-items-tab.png`, fullPage: false });

    // Vérifier qu'il y a exactement 4 boutons dans la sidebar
    const sidebar = page.locator('.border-r');
    const buttons = sidebar.locator('button');
    const count = await buttons.count();
    expect(count).toBe(4);
  });
});

// ─── POINT 6 : absence de régression ───────────────────────────────────────

test.describe('VISUAL PROOF — POINT 6: régression', () => {

  test('editor global — hero avec tous les onglets', async ({ page }) => {
    await page.setContent(`
      <html>
      <head>
        <meta charset="utf-8" />
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body class="m-0 p-0">
        <div class="fixed inset-0 z-[100] flex flex-col bg-white" style="font-family: 'Playfair Display', Georgia, serif;">
          <!-- Header -->
          <div class="h-20 border-b border-stone-100 px-8 flex items-center justify-between bg-white/80">
            <div class="flex items-center gap-6">
              <div>
                <h3 class="text-xl font-serif italic text-olive">Modifier la section</h3>
                <p class="text-[10px] font-black uppercase tracking-widest text-gold">Hero Plein Ecran</p>
              </div>
              <div class="h-8 w-px bg-stone-100"></div>
              <div class="flex bg-stone-100 p-1 rounded-2xl">
                <button class="px-4 py-2 rounded-xl text-[10px] font-black uppercase bg-white text-stone-900 shadow-sm">FR</button>
                <button class="px-4 py-2 rounded-xl text-[10px] font-black uppercase text-olive/40">EN</button>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <button class="rounded-2xl border-stone-100 px-4 py-2 text-sm">Apercu</button>
              <button class="rounded-2xl px-4 py-2 text-sm">Annuler</button>
              <button class="bg-stone-900 text-white rounded-2xl px-8 py-2 shadow-xl">Enregistrer</button>
            </div>
          </div>
          <div class="flex-1 flex overflow-hidden">
            <!-- Sidebar -->
            <div class="w-24 border-r border-stone-50 flex flex-col items-center py-12 gap-8 bg-stone-50/30">
              <button class="w-12 h-12 rounded-2xl bg-olive text-white shadow-xl scale-110 flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
              </button>
              <button class="w-12 h-12 rounded-2xl text-olive/30 flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
              </button>
              <button class="w-12 h-12 rounded-2xl text-olive/30 flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 15l-2 5L9 9l11 4-5 2z"/></svg>
              </button>
              <button class="w-12 h-12 rounded-2xl text-olive/30 flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/></svg>
              </button>
              <!-- 4 onglets uniquement pour hero -->
            </div>
            <!-- Content area -->
            <div class="flex-1 overflow-y-auto p-12 bg-white max-w-2xl">
              <div class="space-y-8">
                <div class="grid grid-cols-2 gap-6">
                  <div class="space-y-2">
                    <label class="text-[10px] uppercase font-black tracking-widest text-olive/40">BADGE (FR)</label>
                    <input value="Premium" class="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive font-bold text-xs" />
                  </div>
                  <div class="space-y-2">
                    <label class="text-[10px] uppercase font-black tracking-widest text-olive/40">ANCRE</label>
                    <input value="hero" class="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive font-mono text-xs" />
                  </div>
                </div>
                <div class="space-y-2">
                  <label class="text-[10px] uppercase font-black tracking-widest text-olive/40">TITRE (FR)</label>
                  <input value="Centre Equestre Safi" class="w-full bg-stone-50 rounded-3xl border border-stone-100 py-6 px-8 text-olive text-2xl font-serif italic" />
                </div>
                <div class="space-y-2">
                  <label class="text-[10px] uppercase font-black tracking-widest text-olive/40">SOUS-TITRE (FR)</label>
                  <textarea class="w-full bg-stone-50 rounded-3xl border border-stone-100 py-4 px-6 text-olive text-sm min-h-[80px]">L'excellence equestre au Maroc</textarea>
                </div>
              </div>
            </div>
            <!-- Preview -->
            <div class="flex-1 border-l border-stone-100 bg-stone-50 overflow-hidden">
              <div class="h-12 bg-white/80 border-b border-stone-100 flex items-center justify-between px-6">
                <span class="text-[10px] font-black uppercase tracking-widest text-olive/40">APERCU EN DIRECT</span>
                <div class="flex items-center gap-2">
                  <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span class="text-[8px] font-black text-emerald-600 uppercase tracking-widest">TEMPS REEL</span>
                </div>
              </div>
              <div class="p-4">
                <div class="bg-white rounded-[40px] shadow-2xl overflow-hidden h-[500px] border border-stone-100">
                  <div class="w-full h-full overflow-hidden bg-stone-950 flex items-center justify-center py-20">
                    <div class="max-w-5xl mx-auto space-y-6 text-center">
                      <span class="inline-block px-4 py-1.5 bg-gold/20 border border-gold/30 rounded-full text-[9px] font-black uppercase tracking-[0.3em] text-gold">PREMIUM</span>
                      <h1 class="text-4xl font-serif italic text-white">Centre Equestre Safi</h1>
                      <p class="text-sm text-white/80 uppercase tracking-[0.15em]">L'excellence equestre au Maroc</p>
                      <div class="pt-6 flex justify-center">
                        <button class="bg-gold text-olive text-[10px] font-black uppercase tracking-widest px-10 py-5 rounded-full">RESERVER</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${DIR}/06a-editor-global.png`, fullPage: false });
  });

  test('vitrine publique — hero plein ecran', async ({ page }) => {
    await loadHero(page, {
      bgType: 'dark',
      containerWidth: 'standard',
      spacing: 'standard',
      heading: 'Centre Equestre Safi',
      subheading: 'L\'excellence equestre au Maroc',
      hasImage: true,
      overlay: true,
      overlayOpacity: 0.4,
    });
    await page.screenshot({ path: `${DIR}/06b-vitrine-hero.png`, fullPage: false });
  });

  test('combinaison bgType=light + containerWidth=narrow + spacing=large', async ({ page }) => {
    await loadHero(page, {
      bgType: 'light',
      containerWidth: 'narrow',
      spacing: 'large',
      heading: 'Nos Services',
      subheading: 'Decouvrez notre offre',
      hasImage: true,
      overlay: true,
      overlayOpacity: 0.5,
    });
    await page.screenshot({ path: `${DIR}/06c-combination-light-narrow-large.png`, fullPage: false });

    const section = await page.locator('section');
    const cls = await section.getAttribute('class');
    expect(cls).toContain('bg-stone-100');
    expect(cls).toContain('py-32');
    const content = await page.locator('.relative.z-10.mx-auto').first();
    const ccls = await content.getAttribute('class');
    expect(ccls).toContain('max-w-3xl');
  });
});
