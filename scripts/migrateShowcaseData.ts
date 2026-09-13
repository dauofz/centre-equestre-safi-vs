/**
 * Migration script: showcase_settings → site_sections (ShowcaseSection)
 *
 * Transfers data from the old flat-key-value `showcase_settings` collection
 * to the new typed `site_sections` collection in proper ShowcaseSection format.
 *
 * Usage:
 *   npx tsx scripts/migrateShowcaseData.ts
 *
 * This script is idempotent: it will NOT overwrite existing sections in
 * site_sections unless you pass --force.
 *
 * Flags:
 *   --force   Overwrite sections that already exist in site_sections
 *   --dry-run Show what would be migrated without writing
 */

import {
  collection,
  getDocs,
  writeBatch,
  doc,
  serverTimestamp,
  query,
  limit,
} from 'firebase/firestore';
import { db } from '../src/lib/firebase';
import { SectionType, ShowcaseSection } from '../src/types/showcase';
import { COLLECTIONS } from '../src/constants/showcase';

// ─── Argument parsing ───────────────────────────────────────────────────────

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const DRY_RUN = args.includes('--dry-run');

// ─── Helpers ────────────────────────────────────────────────────────────────

function ml(value: string): { fr: string; en: string; es: string; ar: string } {
  return { fr: value, en: value, es: value, ar: value };
}

function pick<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  ...keys: K[]
): Pick<T, K> {
  const result: Record<string, unknown> = {};
  keys.forEach((k) => {
    if (obj[k] !== undefined) result[k as string] = obj[k];
  });
  return result as Pick<T, K>;
}

function bool(val: unknown, defaultVal = true): boolean {
  if (val === false || val === 'false') return false;
  if (val === true || val === 'true') return true;
  return defaultVal;
}

// ─── Main migration logic ───────────────────────────────────────────────────

async function migrate() {
  console.log('═══════════════════════════════════════════');
  console.log('  Showcase Data Migration');
  console.log('  showcase_settings → site_sections');
  console.log('═══════════════════════════════════════════');
  console.log(`  Mode:   ${DRY_RUN ? '🔍 DRY RUN' : FORCE ? '⚡ FORCE' : '🛡️  SAFE'}`);
  console.log('───────────────────────────────────────────\n');

  // 1. Check if site_sections already has data
  const existingQuery = query(
    collection(db, COLLECTIONS.SITE_SECTIONS),
    limit(1),
  );
  const existingSnap = await getDocs(existingQuery);
  const hasExistingData = !existingSnap.empty;

  if (hasExistingData && !FORCE) {
    console.log(
      '⚠️  site_sections already contains data. Use --force to overwrite.',
    );
    console.log('   Existing sections found:');
    existingSnap.docs.forEach((d) => {
      const data = d.data();
      console.log(`   • ${data.type || 'unknown'} (${d.id})`);
    });
    console.log('\n   Aborting. Run with --force to replace existing data.\n');
    process.exit(0);
  }

  // 2. Read all showcase_settings documents
  const oldSnap = await getDocs(collection(db, 'showcase_settings'));

  if (oldSnap.empty) {
    console.log('⚠️  No documents found in showcase_settings. Nothing to migrate.\n');
    process.exit(0);
  }

  console.log(`📦 Found ${oldSnap.size} document(s) in showcase_settings:\n`);

  const oldData: Record<string, Record<string, unknown>> = {};
  oldSnap.docs.forEach((d) => {
    const sectionName = d.id.replace('section_', '');
    oldData[sectionName] = d.data();
    const keys = Object.keys(d.data());
    console.log(`   ${d.id} → section "${sectionName}" (${keys.length} fields)`);
  });

  // Merge all old data into one combined config (as DataContext did)
  const merged: Record<string, unknown> = {};
  oldSnap.docs.forEach((d) => {
    const data = d.data();
    // For 'public_content' document, copy all fields
    if (d.id === 'public_content') {
      Object.assign(merged, data);
    } else {
      Object.assign(merged, data);
    }
  });

  console.log(`\n🔀 Merged into ${Object.keys(merged).length} total fields\n`);

  // 3. Build new ShowcaseSection objects
  const sectionsToWrite: ShowcaseSection[] = [];

  // ── Hero Fullscreen ─────────────────────────────────────────────────────
  sectionsToWrite.push({
    id: '', // batch will use auto-generated doc refs
    type: 'hero_fullscreen',
    order: 10,
    isActive: bool(merged.showHero, true),
    visibility: 'all',
    content: {
      title: ml((merged.heroTitle as string) || ''),
      subtitle: ml((merged.heroDesc as string) || ''),
      badge: ml((merged.heroSlogan as string) || ''),
      ctaLabel: ml((merged.heroExploreLabel as string) || 'Découvrir'),
      ctaLink: ml('#'),
      cta2Label: ml((merged.heroBookLabel as string) || ''),
      items: mapHeroSlidesToItems(merged),
    },
    layout: {
      bgType: 'dark',
      alignment: 'center',
      containerWidth: 'full',
      spacing: 'large',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'none',
      duration: 1200,
      parallaxSpeed: 0.3,
    },
    media: {
      type: 'image',
      url: (merged.heroImage as string) || '',
      overlay: true,
      overlayOpacity: 0.5,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── Heritage Split ──────────────────────────────────────────────────────
  const heritageItems: any[] = [];
  for (let i = 1; i <= 2; i++) {
    const imgUrl = merged[`heritageImage${i}`] as string;
    if (imgUrl) {
      heritageItems.push({
        imageUrl: imgUrl,
        title: ml(
          (merged[`heritageImageTitle${i}`] as string) || '',
        ),
        caption: ml(
          (merged[`heritageImageCTA${i}`] as string) || '',
        ),
        order: i * 10,
      });
    }
  }

  sectionsToWrite.push({
    id: '',
    type: 'heritage_split',
    order: 20,
    isActive: bool(merged.showHeritage, true),
    visibility: 'all',
    content: {
      title: ml((merged.heritageTitle as string) || 'Notre Héritage'),
      subtitle: ml((merged.heritageQuote as string) || ''),
      body: ml((merged.heritageDesc as string) || ''),
      items: heritageItems.length > 0 ? heritageItems : undefined,
    },
    layout: {
      bgType: 'light',
      alignment: 'left',
      containerWidth: 'standard',
      spacing: 'large',
      imagePosition: 'right',
    },
    effects: {
      scrollAnimation: 'slide',
      hoverEffect: 'none',
      duration: 800,
    },
    media: {
      type: 'image',
      url: (merged.heritageImage1 as string) || '',
      overlay: false,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── Bento Services ──────────────────────────────────────────────────────
  const serviceItems: any[] = [];
  for (let i = 1; i <= 4; i++) {
    const title = merged[`service${i}Title`] as string;
    const desc = merged[`service${i}Desc`] as string;
    if (title || desc) {
      serviceItems.push({
        title: ml(title || ''),
        description: ml(desc || ''),
        imageUrl: (merged[`service${i}Image`] as string) || '',
        order: i * 10,
      });
    }
  }

  sectionsToWrite.push({
    id: '',
    type: 'bento_services',
    order: 30,
    isActive: bool(merged.showServices, true),
    visibility: 'all',
    content: {
      title: ml((merged.servicesTitle as string) || 'Nos Services'),
      items: serviceItems.length > 0 ? serviceItems : undefined,
    },
    layout: {
      bgType: 'light',
      alignment: 'center',
      containerWidth: 'standard',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'lift',
      duration: 800,
      staggerDelay: 100,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── Facilities (mapped as bento_services items too, or standalone) ──────
  const facilityItems: any[] = [];
  for (let i = 1; i <= 3; i++) {
    const title = merged[`facility${i}Title`] as string;
    const desc = merged[`facility${i}Desc`] as string;
    if (title || desc) {
      facilityItems.push({
        title: ml(title || ''),
        description: ml(desc || ''),
        imageUrl: (merged[`facility${i}Image`] as string) || '',
        order: i * 10,
      });
    }
  }

  if (facilityItems.length > 0) {
    sectionsToWrite.push({
      id: '',
      type: 'bento_services',
      order: 35,
      isActive: bool(merged.showFacilities, true),
      visibility: 'all',
      content: {
        title: ml((merged.facilitiesTitle as string) || 'Nos Installations'),
        items: facilityItems,
      },
      layout: {
        bgType: 'light',
        alignment: 'center',
        containerWidth: 'standard',
        spacing: 'standard',
      },
      effects: {
        scrollAnimation: 'fade',
        hoverEffect: 'lift',
        duration: 800,
        staggerDelay: 100,
      },
      metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
    } as ShowcaseSection);
  }

  // ── Experience / Testimonial ─────────────────────────────────────────────
  const valueItems: any[] = [];
  for (let i = 1; i <= 4; i++) {
    const title = merged[`value${i}Title`] as string;
    const desc = merged[`value${i}Desc`] as string;
    if (title || desc) {
      valueItems.push({
        title: ml(title || ''),
        description: ml(desc || ''),
        imageUrl: (merged[`value${i}Image`] as string) || '',
        order: i * 10,
      });
    }
  }

  sectionsToWrite.push({
    id: '',
    type: 'testimonial_carousel',
    order: 40,
    isActive: bool(merged.showExperience, true),
    visibility: 'all',
    content: {
      title: ml('Notre Équipe'),
      subtitle: ml((merged.teamDesc as string) || ''),
      items: valueItems.length > 0 ? valueItems : undefined,
    },
    layout: {
      bgType: 'gradient',
      alignment: 'center',
      containerWidth: 'standard',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'scale',
      duration: 800,
      staggerDelay: 150,
    },
    media: {
      type: 'image',
      url: (merged.teamImage as string) || '',
      overlay: false,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── CTA Dark ─────────────────────────────────────────────────────────────
  if ((merged.ctaTitle as string) || (merged.ctaDesc as string)) {
    sectionsToWrite.push({
      id: '',
      type: 'cta_dark',
      order: 45,
      isActive: bool(merged.showCTA, true),
      visibility: 'all',
      content: {
        title: ml((merged.ctaTitle as string) || 'Rejoignez-nous'),
        body: ml((merged.ctaDesc as string) || ''),
        ctaLabel: ml('Contactez-nous'),
        badge: ml((merged.finalQuote as string) || ''),
      },
      layout: {
        bgType: 'dark',
        alignment: 'center',
        containerWidth: 'wide',
        spacing: 'large',
      },
      effects: {
        scrollAnimation: 'fade',
        hoverEffect: 'none',
        duration: 800,
      },
      metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
    } as ShowcaseSection);
  }

  // ── Pricing Tiers ────────────────────────────────────────────────────────
  const oldPricing = merged.pricing as any[];
  const pricingItems = Array.isArray(oldPricing)
    ? oldPricing.map((item: any, idx: number) => ({
        title: ml(item.title || ''),
        description: ml((item as any).description || ''),
        price: item.price || '0',
        currency: ml((merged.currencySymbol as string) || 'DH'),
        period: ml(item.billing || '/mois'),
        isHighlighted: !!item.isHighlighted,
        features: item.features
          ? item.features.map((f: string) => ml(f))
          : [],
        order: (idx + 1) * 10,
      }))
    : [];

  sectionsToWrite.push({
    id: '',
    type: 'pricing_tiers',
    order: 50,
    isActive: true,
    visibility: 'all',
    content: {
      title: ml('Nos Tarifs'),
      items: pricingItems.length > 0 ? pricingItems : undefined,
    },
    layout: {
      bgType: 'gradient',
      alignment: 'center',
      containerWidth: 'standard',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'scale',
      duration: 800,
      staggerDelay: 150,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── Footer Modular ───────────────────────────────────────────────────────
  sectionsToWrite.push({
    id: '',
    type: 'footer_modular',
    order: 60,
    isActive: bool(merged.showHeaderFooter, true),
    visibility: 'all',
    content: {
      brandSlogan: ml(
        ((merged.logoTextTop as string) || '') +
          ' ' +
          ((merged.logoTextBottom as string) || ''),
      ),
      copyright: ml(`© ${new Date().getFullYear()} Centre Équestre de Safi`),
      contact: {
        address: (merged.footerAddress as string) || '',
        phone: (merged.phone as string) || (merged.whatsappNumber as string) || '',
        email: (merged.email as string) || '',
        hours: '',
      },
      socials: {
        facebook: (merged.facebookLink as string) || '',
        instagram: (merged.instagramLink as string) || '',
        youtube: (merged.youtubeLink as string) || '',
        linkedin: '',
      },
      newsletter: {
        enabled: false,
        placeholder: ml('Votre email'),
      },
    },
    layout: {
      bgType: 'light',
      alignment: 'left',
      containerWidth: 'full',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'none',
      duration: 800,
    },
    media: {
      type: 'image',
      url: (merged.logoUrl as string) || '',
      overlay: false,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── News Section ─────────────────────────────────────────────────────────
  sectionsToWrite.push({
    id: '',
    type: 'news_section',
    order: 70,
    isActive: true,
    visibility: 'all',
    content: {
      title: ml('Actualités'),
      subtitle: ml('Les dernières nouvelles du centre'),
      badge: ml('NEWS'),
    },
    layout: {
      bgType: 'light',
      alignment: 'center',
      containerWidth: 'standard',
      spacing: 'large',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'lift',
      duration: 800,
      staggerDelay: 100,
    },
    metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
  } as ShowcaseSection);

  // ── Values Marquee (from old heritage values) ────────────────────────────
  const marqueeValues: any[] = [];
  for (let i = 1; i <= 2; i++) {
    const title = merged[`value${i}Title`] as string;
    if (title) {
      marqueeValues.push({
        title: ml(title),
        order: i * 10,
      });
    }
  }

  if (marqueeValues.length > 0) {
    sectionsToWrite.push({
      id: '',
      type: 'values_marquee',
      order: 25,
      isActive: bool(merged.showHeritage, true),
      visibility: 'all',
      content: {
        items: marqueeValues,
      },
      layout: {
        bgType: 'light',
        alignment: 'center',
        containerWidth: 'full',
        spacing: 'small',
        loop: true,
      },
      effects: {
        scrollAnimation: 'none',
        hoverEffect: 'none',
        duration: 0,
      },
      metadata: { createdAt: serverTimestamp() as any, updatedAt: serverTimestamp() as any, author: 'migration' },
    } as ShowcaseSection);
  }

  // 4. Write to Firestore
  if (DRY_RUN) {
    console.log('\n🔍 DRY RUN — Would write:\n');
    sectionsToWrite.forEach((s, idx) => {
      console.log(`   ${idx + 1}. ${s.type} (order: ${s.order}, active: ${s.isActive})`);
      console.log(`      Title: ${s.content?.title?.fr || '(empty)'}`);
      console.log(`      Items: ${s.content?.items?.length || 0}`);
      console.log(`      Media: ${s.media?.url ? '✓' : '✗'}`);
      console.log('');
    });
    console.log(`   Total: ${sectionsToWrite.length} section(s)\n`);
    console.log('   Run without --dry-run to write to Firestore.\n');
    process.exit(0);
  }

  // Write in batches (Firestore batch limit: 500)
  const BATCH_LIMIT = 500;
  for (let i = 0; i < sectionsToWrite.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    const chunk = sectionsToWrite.slice(i, i + BATCH_LIMIT);

    chunk.forEach((section, idx) => {
      const docRef = doc(collection(db, COLLECTIONS.SITE_SECTIONS));
      batch.set(docRef, {
        ...section,
        id: docRef.id,
        metadata: {
          ...section.metadata,
          migratedFrom: 'showcase_settings',
          migratedAt: serverTimestamp(),
        },
      });
    });

    await batch.commit();
    console.log(`✅ Batch ${Math.floor(i / BATCH_LIMIT) + 1} committed (${chunk.length} sections)`);
  }

  console.log('\n═══════════════════════════════════════════');
  console.log(`  ✅ Migration complete!`);
  console.log(`  ${sectionsToWrite.length} section(s) written to site_sections`);
  console.log('═══════════════════════════════════════════\n');
}

// ─── Parse heroSlides into section items ────────────────────────────────────

function mapHeroSlidesToItems(merged: Record<string, unknown>): any[] | undefined {
  const slides = merged.heroSlides as any[];
  if (!Array.isArray(slides) || slides.length === 0) return undefined;

  return slides.map((slide: any, idx: number) => ({
    title: ml(slide.title || ''),
    description: ml(slide.description || ''),
    imageUrl: slide.image || '',
    icon: slide.videoUrl ? 'video' : 'image',
    order: (idx + 1) * 10,
  }));
}

// ─── Run ────────────────────────────────────────────────────────────────────

migrate()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  });
