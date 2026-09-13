import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Palette, Type, RotateCcw, Check, Loader2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export const ThemeSettings: React.FC = () => {
  const { t } = useTranslation();
  const { tokens, updateColor, updateTypography, resetTokens, loaded } = useTheme();
  const [success, setSuccess] = useState(false);

  const presetPalettes = [
    { id: 'default', labelKey: 'admin:presetDefault', colors: { olive: '#2C3E36', gold: '#967035', cream: '#FDFCF8', ink: '#1A1C1B' } },
    { id: 'royal', labelKey: 'admin:presetRoyal', colors: { olive: '#1B3A4B', gold: '#C9A84C', cream: '#FFF8F0', ink: '#0D1B2A' } },
    { id: 'earth', labelKey: 'admin:presetEarth', colors: { olive: '#5C4033', gold: '#B8860B', cream: '#FAF0E6', ink: '#2F1B14' } },
    { id: 'forest', labelKey: 'admin:presetForest', colors: { olive: '#2D5016', gold: '#DAA520', cream: '#F5FFF5', ink: '#1A2E0A' } },
    { id: 'midnight', labelKey: 'admin:presetMidnight', colors: { olive: '#191970', gold: '#FFD700', cream: '#F8F8FF', ink: '#000033' } },
  ];

  const fontPresets = [
    { id: 'classic', labelKey: 'admin:fontClassic', sans: 'Inter, sans-serif', serif: 'Cormorant Garamond, serif', display: 'Montserrat, sans-serif' },
    { id: 'modern', labelKey: 'admin:fontModern', sans: 'Plus Jakarta Sans, sans-serif', serif: 'Playfair Display, serif', display: 'Space Grotesk, sans-serif' },
    { id: 'elegant', labelKey: 'admin:fontElegant', sans: 'Lato, sans-serif', serif: 'Libre Baskerville, serif', display: 'Raleway, sans-serif' },
    { id: 'minimal', labelKey: 'admin:fontMinimal', sans: 'system-ui, sans-serif', serif: 'Georgia, serif', display: 'system-ui, sans-serif' },
  ];

  const colorFields = [
    { key: 'olive' as const, labelKey: 'admin:colorPrimary' },
    { key: 'gold' as const, labelKey: 'admin:colorAccent' },
    { key: 'cream' as const, labelKey: 'admin:colorBackground' },
    { key: 'ink' as const, labelKey: 'admin:colorText' },
  ];

  const fontFields = [
    { key: 'sans' as const, labelKey: 'admin:fontBody' },
    { key: 'serif' as const, labelKey: 'admin:fontHeadings' },
    { key: 'display' as const, labelKey: 'admin:fontDisplay' },
  ];

  if (!loaded) {
    return (
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
          <Palette className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-2xl font-serif italic text-olive">{t('admin:themeSettings')}</h3>
          <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 mt-1">
            {t('admin:themeSettingsDesc')}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <h4 className="text-[10px] uppercase font-black tracking-widest text-olive/30 mb-4">{t('admin:palettePresets')}</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {presetPalettes.map((palette) => (
            <button
              key={palette.id}
              onClick={() => {
                Object.entries(palette.colors).forEach(([key, value]) => {
                  updateColor(key as any, value);
                });
                setSuccess(true);
                setTimeout(() => setSuccess(false), 2000);
              }}
              className={cn(
                "p-3 rounded-2xl border-2 transition-all group",
                "hover:shadow-lg hover:scale-105"
              )}
              style={{ borderColor: tokens.colors.olive === palette.colors.olive ? tokens.colors.gold : 'transparent' }}
            >
              <div className="flex gap-1 mb-2 justify-center">
                {Object.values(palette.colors).map((color, i) => (
                  <div key={i} className="w-5 h-5 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: color }} />
                ))}
              </div>
              <p className="text-[9px] font-black uppercase tracking-widest text-olive/50">{t(palette.labelKey)}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h4 className="text-[10px] uppercase font-black tracking-widest text-olive/30 mb-4">{t('admin:customColors')}</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {colorFields.map(({ key, labelKey }) => (
            <div key={key} className="space-y-2">
              <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t(labelKey)}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={tokens.colors[key]}
                  onChange={(e) => updateColor(key, e.target.value)}
                  className="w-10 h-10 rounded-xl border-2 border-stone-200 cursor-pointer overflow-hidden"
                />
                <input
                  type="text"
                  value={tokens.colors[key]}
                  onChange={(e) => updateColor(key, e.target.value)}
                  className="flex-1 bg-stone-50 rounded-xl border-none p-2 text-xs font-mono font-bold text-olive focus:ring-2 focus:ring-gold"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h4 className="text-[10px] uppercase font-black tracking-widest text-olive/30 mb-4 flex items-center gap-2">
          <Type className="w-3 h-3" /> {t('admin:fontPresets')}
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {fontPresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                updateTypography('sans', preset.sans);
                updateTypography('serif', preset.serif);
                updateTypography('display', preset.display);
                setSuccess(true);
                setTimeout(() => setSuccess(false), 2000);
              }}
              className={cn(
                "p-4 rounded-2xl border-2 transition-all text-left",
                tokens.typography.sans === preset.sans
                  ? "border-gold bg-gold/5"
                  : "border-stone-100 hover:border-stone-200"
              )}
            >
              <p className="text-[9px] font-black uppercase tracking-widest text-olive/30 mb-2">{t(preset.labelKey)}</p>
              <p style={{ fontFamily: preset.serif }} className="text-lg text-olive mb-1">{t('admin:fontPreviewText')}</p>
              <p style={{ fontFamily: preset.sans }} className="text-[10px] text-olive/40">{t('admin:fontPreviewText')}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h4 className="text-[10px] uppercase font-black tracking-widest text-olive/30 mb-4">{t('admin:customFonts')}</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fontFields.map(({ key, labelKey }) => (
            <div key={key} className="space-y-1">
              <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t(labelKey)}</label>
              <input
                className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
                value={tokens.typography[key]}
                onChange={(e) => updateTypography(key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-olive/5">
        <button
          onClick={() => {
            resetTokens();
            setSuccess(true);
            setTimeout(() => setSuccess(false), 2000);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-olive/40 hover:text-olive hover:bg-stone-50 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" /> {t('admin:resetTheme')}
        </button>
        {success && (
          <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
            <Check className="w-4 h-4" /> {t('admin:themeSaved')}
          </div>
        )}
      </div>
    </motion.div>
  );
};
