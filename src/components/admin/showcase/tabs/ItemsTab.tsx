import React from 'react';
import { MotionLazy } from '../../../ui/MotionLazy';
import { Icon } from '../../../ui/Icon';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../ui/Button';
import { MediaUploader } from '../../MediaUploader';
import { ShowcaseSection, MultilingualContent } from '../../../../types/showcase';

interface ItemsTabProps {
  editedSection: Partial<ShowcaseSection>;
  setEditedSection: React.Dispatch<React.SetStateAction<Partial<ShowcaseSection>>>;
  activeLang: string;
  handleAddItem: () => void;
  handleRemoveItem: (idx: number) => void;
  handleItemChange: (idx: number, field: string, value: any) => void;
}

export const ItemsTab: React.FC<ItemsTabProps> = ({ 
  editedSection, 
  setEditedSection,
  activeLang,
  handleAddItem,
  handleRemoveItem,
  handleItemChange
}) => {
  const { t } = useTranslation('showcase');

  const getField = (item: any, field: string): string => {
    const val = item[field];
    if (typeof val === 'string') return val;
    if (val && typeof val === 'object') return val[activeLang] || '';
    return '';
  };

  const sectionType = editedSection.type || '';
  const isNews = sectionType === 'news_section';
  const isPricing = sectionType === 'pricing_tiers';
  const isTestimonial = sectionType === 'testimonial_carousel';

  // Champs communs affichés selon le type de section
  const showPricing = isPricing;
  const showAuthor = isTestimonial;
  const showFeatures = isPricing || sectionType === 'bento_services';
  const showQuote = isTestimonial;
  const showSpan = !isTestimonial && !isNews;

  return (
    <MotionLazy component="motion.div"
      key="items"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-serif italic text-olive">{t('admin:vitrine.itemsTitle')}</h4>
          <p className="text-[10px] font-bold text-olive/40 uppercase tracking-widest">{t('admin:vitrine.itemsSubtitle')}</p>
        </div>
        <Button onClick={handleAddItem} size="sm" className="bg-gold text-olive border-none shadow-lg shadow-gold/20">
          <Icon name="plus" className="w-4 h-4 mr-2" /> {t('admin:vitrine.addItem')}
        </Button>
      </div>

      <div className="space-y-4">
        {(editedSection.content?.items || []).map((item, idx) => (
          <div key={idx} className="group bg-stone-50 rounded-[32px] border border-stone-100 p-6 md:p-8 hover:bg-white hover:shadow-xl hover:border-gold/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-stone-300 border border-stone-100 shadow-sm">
                  <Icon name="grip-vertical" className="w-5 h-5" />
                </div>
                <h5 className="font-serif italic text-olive text-base">
                  {getField(item, 'title') || t('admin:vitrine.addItem')}
                </h5>
              </div>
              <button onClick={() => handleRemoveItem(idx)} className="p-2 text-stone-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                <Icon name="trash-2" className="w-4 h-4" />
              </button>
            </div>

            {/* ── Grille principale : 2 colonnes larges ────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              
              {/* COLONNE 1 : Titre, Description, Citation, Fonctionnalités */}
              <div className="space-y-5">
                <Field label={`${t('admin:vitrine.fieldItemTitle')} (${activeLang})`}>
                  <input
                    value={getField(item, 'title')}
                    onChange={(e) => handleItemChange(idx, 'title', e.target.value)}
                    className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm font-bold"
                    placeholder={t('admin:vitrine.fieldItemTitle') || "Titre de l'élément..."}
                  />
                </Field>

                <Field label={`${isNews ? t('admin:vitrine.fieldItemDescriptionNews') : t('admin:vitrine.fieldItemDescription')} (${activeLang})`}>
                  <textarea
                    value={getField(item, 'description')}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm min-h-[80px]"
                    placeholder={isNews ? (t('admin:vitrine.placeholderItemDescriptionNews') || "Description ou extrait de l'actualité...") : (t('admin:vitrine.fieldItemDescription') || "Description détaillée...")}
                  />
                </Field>

                {showQuote && (
                  <Field label={`${t('admin:vitrine.fieldItemQuote')} (${activeLang})`}>
                    <textarea
                      value={getField(item, 'quote')}
                      onChange={(e) => handleItemChange(idx, 'quote', e.target.value)}
                      className="w-full bg-white rounded-xl border border-stone-100 py-3 px-4 text-sm italic font-serif"
                      placeholder={t('admin:vitrine.placeholderQuote') || "Ex : Une expérience inoubliable..."}
                    />
                  </Field>
                )}

                {showFeatures && (
                  <Field label={`${t('admin:vitrine.fieldItemFeatures')} (${t('admin:vitrine.onePerLine')})`}>
                    <textarea
                      value={Array.isArray(item.features) ? item.features.map(f => typeof f === 'string' ? f : (f as any)?.[activeLang] || '').join('\n') : ''}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n').filter(l => l.trim() !== '');
                        handleItemChange(idx, 'features', lines);
                      }}
                      className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm min-h-[120px]"
                      placeholder={t('admin:vitrine.onePerLine') || "Une caractéristique par ligne..."}
                    />
                  </Field>
                )}
              </div>

              {/* COLONNE 2 : Prix, Span, Image, Auteur, etc. */}
              <div className="space-y-5">
                {/* Ligne prix — 3 champs côte à côte */}
                {showPricing && (
                  <div className="grid grid-cols-3 gap-3">
                    <Field label={t('admin:vitrine.fieldItemPrice')}>
                      <input
                        value={item.price || ''}
                        onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                        className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm font-mono font-bold"
                      />
                    </Field>
                    <Field label={t('admin:vitrine.fieldItemCurrency')}>
                      <input
                        value={getField(item, 'currency')}
                        onChange={(e) => handleItemChange(idx, 'currency', e.target.value)}
                        className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm"
                        placeholder="€, DH..."
                      />
                    </Field>
                    <Field label={t('admin:vitrine.fieldItemPeriod')}>
                      <input
                        value={getField(item, 'period')}
                        onChange={(e) => handleItemChange(idx, 'period', e.target.value)}
                        className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm"
                        placeholder="/mois"
                      />
                    </Field>
                  </div>
                )}

                {/* Span + Thème */}
                {showSpan && (
                  <div className="grid grid-cols-3 gap-3">
                    <Field label={t('admin:vitrine.fieldItemColSpan')}>
                      <select
                        value={item.span?.col || 1}
                        onChange={(e) => handleItemChange(idx, 'span', { ...item.span, col: parseInt(e.target.value) })}
                        className="w-full bg-white rounded-xl border-stone-100 py-2.5 px-4 text-sm font-bold"
                      >
                        <option value={1}>{t('admin:vitrine.itemsCol1')}</option>
                        <option value={2}>{t('admin:vitrine.itemsCol2')}</option>
                      </select>
                    </Field>
                    <Field label={t('admin:vitrine.fieldItemRowSpan')}>
                      <select
                        value={item.span?.row || 1}
                        onChange={(e) => handleItemChange(idx, 'span', { ...item.span, row: parseInt(e.target.value) })}
                        className="w-full bg-white rounded-xl border-stone-100 py-2.5 px-4 text-sm font-bold"
                      >
                        <option value={1}>{t('admin:vitrine.itemsRow1')}</option>
                        <option value={2}>{t('admin:vitrine.itemsRow2')}</option>
                      </select>
                    </Field>
                    <Field label={t('admin:vitrine.fieldItemTheme')}>
                      <select
                        value={item.bgOverride || ''}
                        onChange={(e) => handleItemChange(idx, 'bgOverride', e.target.value)}
                        className="w-full bg-white rounded-xl border-stone-100 py-2.5 px-4 text-sm font-bold"
                      >
                        <option value="">{t('admin:vitrine.themeInherit')}</option>
                        <option value="light">{t('admin:vitrine.themeLight')}</option>
                        <option value="dark">{t('admin:vitrine.themeDark')}</option>
                      </select>
                    </Field>
                  </div>
                )}

                {/* Icone */}
                <div className="grid grid-cols-2 gap-3">
                  <Field label={t('admin:vitrine.fieldItemIcon')}>
                    <input
                      value={item.icon || ''}
                      onChange={(e) => handleItemChange(idx, 'icon', e.target.value)}
                      className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm font-mono"
                      placeholder="Star, Heart..."
                    />
                  </Field>
                  <Field label={t('admin:vitrine.fieldItemHighlight')}>
                    <label className="flex items-center gap-2 cursor-pointer h-full bg-white rounded-xl border border-stone-100 py-2.5 px-4">
                      <input
                        type="checkbox"
                        checked={!!item.isHighlighted}
                        onChange={(e) => handleItemChange(idx, 'isHighlighted', e.target.checked)}
                        className="w-4 h-4 rounded border-stone-300 text-gold focus:ring-gold"
                      />
                      <span className="text-[10px] font-black uppercase tracking-widest text-olive">{t('admin:vitrine.fieldItemHighlight')}</span>
                    </label>
                  </Field>
                </div>

                {/* Auteur (témoignages) */}
                {showAuthor && (
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={t('admin:vitrine.fieldItemAuthorName')}>
                      <div className="flex items-center gap-2 bg-white rounded-xl border border-stone-100 py-2.5 px-4">
                        <Icon name="user" className="w-4 h-4 text-stone-300 shrink-0" />
                        <input
                          value={item.authorName || ''}
                          onChange={(e) => handleItemChange(idx, 'authorName', e.target.value)}
                          className="w-full bg-transparent text-sm font-bold focus:outline-none"
                        />
                      </div>
                    </Field>
                    <Field label={t('admin:vitrine.fieldItemAuthorRole')}>
                      <input
                        value={item.authorRole || ''}
                        onChange={(e) => handleItemChange(idx, 'authorRole', e.target.value)}
                        className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm"
                        placeholder={t('admin:vitrine.placeholderAuthorRole') || "Ex : Cavalier G7, Client..."}
                      />
                    </Field>
                  </div>
                )}

                {/* Avatar + Note (témoignages) */}
                {showAuthor && (
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={t('admin:vitrine.fieldItemAvatar')}>
                      <MediaUploader
                        accept="image"
                        initialMedia={{ type: 'image', url: item.avatarUrl || '' }}
                        onMediaChange={(media) => handleItemChange(idx, 'avatarUrl', media.url || '')}
                      />
                    </Field>
                    <Field label={t('admin:vitrine.fieldItemRating')}>
                      <div className="flex items-center gap-2 bg-white rounded-xl border border-stone-100 py-2.5 px-4">
                        <Icon name="star" className="w-4 h-4 text-gold shrink-0" />
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={item.rating || 5}
                          onChange={(e) => handleItemChange(idx, 'rating', parseInt(e.target.value))}
                          className="w-full bg-transparent text-sm font-bold focus:outline-none"
                        />
                      </div>
                    </Field>
                  </div>
                )}
              </div>
            </div>

            {/* ── Légende + Image + Crédit — pleine largeur ──────────────── */}
            <div className="mt-5 space-y-4 border-t border-stone-100 pt-5">
              <Field label={`${t('admin:vitrine.fieldItemCaption')} (${activeLang})`}>
                <input
                  value={getField(item, 'caption')}
                  onChange={(e) => handleItemChange(idx, 'caption', e.target.value)}
                  className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm"
                />
              </Field>

              <Field label={t('admin:vitrine.fieldItemImage')}>
                <MediaUploader
                  accept="both"
                  initialMedia={{
                    type: item.type || item.mediaType || (item.video ? 'video' : 'image'),
                    url: item.imageUrl || item.image || item.video || ''
                  }}
                  onMediaChange={(media) => {
                    setEditedSection(prev => {
                      const newItems = [...(prev.content?.items || [])];
                      const updatedItem = { ...newItems[idx] };
                      updatedItem.imageUrl = media.url || '';
                      updatedItem.type = media.type || 'image';
                      newItems[idx] = updatedItem as any;
                      return { ...prev, content: { ...prev.content, items: newItems } as any };
                    });
                  }}
                />
              </Field>

              <Field label={t('admin:vitrine.fieldPhotoCredit')}>
                <input
                  value={item.credit || ''}
                  onChange={(e) => handleItemChange(idx, 'credit', e.target.value)}
                  className="w-full bg-white rounded-xl border border-stone-100 py-2.5 px-4 text-sm font-mono"
                  placeholder={t('admin:vitrine.placeholderPhotoCredit') || "Ex : © Photographe 2024"}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
    </MotionLazy>
  );
};

// ── Petit helper pour wrapper label + champ ───────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[9px] uppercase font-bold tracking-widest text-olive/40">{label}</label>
      {children}
    </div>
  );
}
