import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import {
  Palette, RefreshCw, Eye, EyeOff, Check,
  Type, Square, Info,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useTheme } from '../../../context/ThemeContext';
import { DEFAULT_DESIGN_TOKENS } from '../../../types/theme';
import { Button } from '../../ui/Button';

/**
 * Color picker input that works with hex values.
 */
const ColorSwatch: React.FC<{
  label: string;
  value: string;
  cssVar?: string;
  onChange: (value: string) => void;
}> = ({ label, value, cssVar, onChange }) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
          {label}
          {cssVar && <span className="ml-2 font-mono text-[8px] text-olive/20">{cssVar}</span>}
        </label>
      </div>
      <div className={cn(
        "flex items-center gap-3 p-2 rounded-2xl border-2 transition-all",
        focused ? "border-gold/40 bg-white shadow-sm" : "border-transparent bg-stone-50",
      )}>
        <div className="relative flex-shrink-0">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div
            className="w-10 h-10 rounded-xl border-2 border-white shadow-md cursor-pointer"
            style={{ backgroundColor: value }}
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="flex-1 bg-transparent text-sm font-mono text-olive outline-none min-w-0"
          placeholder="#000000"
        />
        <span
          className="px-2 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider text-white/80 shadow-inner"
          style={{ backgroundColor: value, color: isLightColor(value) ? '#1A1C1B' : '#ffffff' }}
        >
          Aa
        </span>
      </div>
    </div>
  );
};

/** Determine if a hex colour is light (for text contrast). */
function isLightColor(hex: string): boolean {
  const normalized = hex.replace(/^#/, '');
  const full = normalized.length === 3
    ? normalized.replace(/(.)/g, '$1$1')
    : normalized;
  const num = parseInt(full, 16);
  if (isNaN(num)) return false;
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 160;
}

export const VisualIdentitySection: React.FC = () => {
  const { t } = useTranslation();
  const { tokens, updateColor, resetTokens } = useTheme();
  const [showPreview, setShowPreview] = useState(true);

  return (
    <div className="space-y-16">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-serif italic text-olive">{t('visualIdentityTitle')}</h3>
          <p className="text-[10px] font-bold uppercase tracking-widest text-olive/40 mt-1 flex items-center gap-2">
            <Palette className="w-3 h-3" />
            {t('visualIdentityDesc')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={cn(
              "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
              showPreview ? "bg-stone-900 text-white" : "bg-stone-100 text-olive/40",
            )}
          >
            {showPreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {t('previewButton')}
          </button>
          <Button
            variant="outline"
            size="sm"
            onClick={resetTokens}
            className="text-[10px] flex items-center gap-2 rounded-xl"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t('resetButton')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* ─── Color palette editor (3/5 width) ─── */}
        <div className={cn("space-y-12", showPreview ? "lg:col-span-3" : "lg:col-span-5")}>
          {/* Primary Colors */}
          <div className="space-y-6">
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-olive/60 flex items-center gap-3">
              <Square className="w-4 h-4 text-gold" />
              {t('primaryColorsTitle')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ColorSwatch label={t('colorOlive')} value={tokens.colors.olive} cssVar="--color-olive" onChange={(v) => updateColor('olive', v)} />
              <ColorSwatch label={t('colorOliveLight')} value={tokens.colors.oliveLight} cssVar="--color-olive-light" onChange={(v) => updateColor('oliveLight', v)} />
              <ColorSwatch label={t('colorGold')} value={tokens.colors.gold} cssVar="--color-gold" onChange={(v) => updateColor('gold', v)} />
              <ColorSwatch label={t('colorGoldLight')} value={tokens.colors.goldLight} cssVar="--color-gold-light" onChange={(v) => updateColor('goldLight', v)} />
            </div>
          </div>

          {/* Backgrounds */}
          <div className="space-y-6">
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-olive/60 flex items-center gap-3">
              <Square className="w-4 h-4 text-gold" />
              {t('backgroundsTitle')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ColorSwatch label={t('colorCream')} value={tokens.colors.cream} cssVar="--color-cream" onChange={(v) => updateColor('cream', v)} />
              <ColorSwatch label={t('colorSand')} value={tokens.colors.sand} cssVar="--color-sand" onChange={(v) => updateColor('sand', v)} />
              <ColorSwatch label={t('colorStone')} value={tokens.colors.stone} cssVar="--color-stone" onChange={(v) => updateColor('stone', v)} />
            </div>
            <p className="text-[9px] text-olive/30 italic leading-relaxed">
              💡 Le fond de page actuel utilise <code className="font-mono bg-stone-100 px-1 rounded">bg-cream</code>. Modifiez la valeur ci-dessus pour voir le changement en temps réel sur toute l'interface.
            </p>
          </div>

          {/* Text */}
          <div className="space-y-6">
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-olive/60 flex items-center gap-3">
              <Type className="w-4 h-4 text-gold" />
              {t('textColorsTitle')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ColorSwatch label={t('colorInk')} value={tokens.colors.ink} cssVar="--color-ink" onChange={(v) => updateColor('ink', v)} />
            </div>
          </div>
        </div>

        {/* ─── Live Preview Panel (2/5 width) ─── */}
        {showPreview && (
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-24 space-y-6"
            >
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/40 flex items-center gap-2">
                <Eye className="w-3.5 h-3.5" />
                {t('admin:vitrine.realTimeSync')}
              </h4>

              {/* Preview card */}
              <div className="bg-white rounded-[32px] border border-stone-200 shadow-xl overflow-hidden">
                {/* Color bar */}
                <div className="h-2" style={{ background: `linear-gradient(90deg, ${tokens.colors.olive}, ${tokens.colors.gold})` }} />

                <div className="p-8 space-y-6">
                  {/* Badge preview */}
                  <span
                    className="inline-flex items-center px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest"
                    style={{
                      backgroundColor: tokens.colors.gold + '20',
                      color: tokens.colors.gold,
                      border: `1px solid ${tokens.colors.gold}40`,
                    }}
                  >
                    <Check className="w-3 h-3 mr-1.5" />
                    {t('admin:vitrine.activeSectionLabel')}
                  </span>

                  {/* Title preview */}
                  <div>
                    <h3
                      className="text-3xl font-serif italic leading-tight"
                      style={{ color: tokens.colors.olive }}
                    >
                      {t('appName')}
                    </h3>
                    <p
                      className="text-sm mt-2"
                      style={{ color: tokens.colors.ink + '80' }}
                    >
                      {t('welcome')}
                    </p>
                  </div>

                  {/* CTA Button */}
                  <button
                    className="px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg transition-all hover:-translate-y-1"
                    style={{
                      backgroundColor: tokens.colors.gold,
                      color: tokens.colors.olive,
                    }}
                  >
                    {t('admin:vitrine.fieldPrimaryCta')}
                  </button>

                  {/* Card sample */}
                  <div
                    className="p-6 rounded-[24px] border space-y-3"
                    style={{
                      backgroundColor: tokens.colors.cream,
                      borderColor: tokens.colors.stone,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: tokens.colors.gold + '15', color: tokens.colors.gold }}
                      >
                        <Palette className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold" style={{ color: tokens.colors.olive }}>
                          {t('admin:vitrine.sectionLabel')}
                        </p>
                        <p className="text-[10px]" style={{ color: tokens.colors.ink + '50' }}>
                          {t('admin:vitrine.unsavedChangesDesc')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {['#1', '#2', '#3'].map((n) => (
                        <div
                          key={n}
                          className="h-2 flex-1 rounded-full"
                          style={{ backgroundColor: tokens.colors.sand }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Color dots legend */}
                  <div className="flex flex-wrap gap-3 pt-2">
                  {Object.entries(tokens.colors).map(([name, hex]) => (
                    <div key={name} className="flex items-center gap-1.5">
                      <div
                        className="w-4 h-4 rounded-md border border-white/50 shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-[8px] font-mono text-olive/40">
                        {t(`admin:vitrine.color${name.charAt(0).toUpperCase() + name.slice(1)}`, { defaultValue: name })}
                      </span>
                    </div>
                  ))}
                  </div>
                  </div>
                  </div>
                  </motion.div>
                  </div>
                  )}
                  </div>

                  {/* ─── Typography section ─── */}
                  <div className="border-t border-stone-200 pt-12 space-y-6">
                  <h4 className="text-sm font-black uppercase tracking-[0.2em] text-olive/60 flex items-center gap-3">
                  <Type className="w-4 h-4 text-gold" />
                  {t('typographyTitle')}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                  { name: t('fontSans'), cssVar: '--font-sans', family: tokens.typography.sans, sample: 'Inter, system-ui, sans-serif' },
                  { name: t('fontSerif'), cssVar: '--font-serif', family: tokens.typography.serif, sample: 'Cormorant Garamond, serif' },
                  { name: t('fontDisplay'), cssVar: '--font-display', family: tokens.typography.display, sample: 'Montserrat, sans-serif' },
                  ].map((font) => (
                  <div
                  key={font.name}
                  className="p-6 bg-white rounded-[24px] border border-stone-200 space-y-4 shadow-sm"
                  >
                  <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase tracking-widest text-olive/40">{font.name}</span>
                  <code className="text-[8px] font-mono text-olive/20">{font.cssVar}</code>
                  </div>
                  <p className="text-lg" style={{ fontFamily: font.family }}>
                  {font.sample}
                  </p>
                  <p className="text-[10px] text-olive/30 font-mono break-all">{font.family}</p>
                  </div>
                  ))}
                  </div>
                  </div>
                  </div>
                  );
                  };

export default VisualIdentitySection;
