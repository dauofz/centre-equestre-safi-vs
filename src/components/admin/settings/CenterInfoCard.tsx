import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Building2, Save, Loader2, Check, MapPin, Phone, Mail, Globe, Camera, Image } from 'lucide-react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface CenterInfo {
  name: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  whatsappNumber: string;
  logoUrl: string;
  logoTextTop: string;
  logoTextBottom: string;
  currencySymbol: string;
  currencyCode: string;
}

const DEFAULT_CENTER_INFO: CenterInfo = {
  name: '',
  address: '',
  city: 'Safi',
  postalCode: '',
  country: 'Maroc',
  phone: '',
  email: '',
  website: '',
  whatsappNumber: '',
  logoUrl: '',
  logoTextTop: 'CLUB ÉQUESTRE DE SAFI',
  logoTextBottom: 'KARTING, SAFI - MOROCCO',
  currencySymbol: 'DH',
  currencyCode: 'MAD',
};

export const CenterInfoCard: React.FC = () => {
  const { t } = useTranslation();
  const [info, setInfo] = useState<CenterInfo>(DEFAULT_CENTER_INFO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadInfo = async () => {
      try {
        const snap = await getDoc(doc(db, 'showcase_settings', 'center_info'));
        if (snap.exists()) {
          setInfo({ ...DEFAULT_CENTER_INFO, ...snap.data() } as CenterInfo);
        }
      } catch (err) {
        console.error('Error loading center info:', err);
      } finally {
        setLoading(false);
      }
    };
    loadInfo();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'showcase_settings', 'center_info'), info);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error saving center info:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: keyof CenterInfo) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setInfo(prev => ({ ...prev, [field]: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const updateField = (field: keyof CenterInfo, value: string) => {
    setInfo(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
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
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-2xl font-serif italic text-olive">{t('admin:centerInfo')}</h3>
          <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 mt-1">
            {t('admin:centerInfoDesc')}
          </p>
        </div>
      </div>

      {/* Logo Section */}
      <div className="mb-8">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 mb-3 block">
          {t('admin:logo')}
        </label>
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-stone-100 flex items-center justify-center overflow-hidden border border-olive/5">
            {info.logoUrl ? (
              <img src={info.logoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
            ) : (
              <Image className="w-8 h-8 text-olive/20" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-50 hover:bg-stone-100 transition-all cursor-pointer text-xs font-bold text-olive">
              <Camera className="w-3.5 h-3.5 text-gold" />
              {info.logoUrl ? t('admin:changeLogo') : t('admin:uploadLogo')}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'logoUrl')} />
            </label>
            {info.logoUrl && (
              <button
                type="button"
                onClick={() => updateField('logoUrl', '')}
                className="text-[9px] font-black uppercase tracking-widest text-rose-400 hover:text-rose-500 transition-colors"
              >
                {t('admin:removeLogo')}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="space-y-1">
            <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:logoTextTop')}</label>
            <input
              className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
              value={info.logoTextTop}
              onChange={(e) => updateField('logoTextTop', e.target.value)}
              placeholder="CLUB ÉQUESTRE DE SAFI"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:logoTextBottom')}</label>
            <input
              className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
              value={info.logoTextBottom}
              onChange={(e) => updateField('logoTextBottom', e.target.value)}
              placeholder="KARTING, SAFI - MOROCCO"
            />
          </div>
        </div>
      </div>

      {/* Center Name */}
      <div className="space-y-1 mb-4">
        <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:centerName')} *</label>
        <input
          className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
          value={info.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="Centre Équestre de Safi"
        />
      </div>

      {/* Address Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30 flex items-center gap-1.5">
            <MapPin className="w-2.5 h-2.5" /> {t('admin:address')}
          </label>
          <input
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder="Route de..."
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:city')}</label>
          <input
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.city}
            onChange={(e) => updateField('city', e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:postalCode')}</label>
          <input
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.postalCode}
            onChange={(e) => updateField('postalCode', e.target.value)}
            placeholder="46000"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:country')}</label>
          <input
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.country}
            onChange={(e) => updateField('country', e.target.value)}
          />
        </div>
      </div>

      {/* Contact Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30 flex items-center gap-1.5">
            <Phone className="w-2.5 h-2.5" /> {t('admin:phone')}
          </label>
          <input
            type="tel"
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+212 5XX..."
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30 flex items-center gap-1.5">
            <Mail className="w-2.5 h-2.5" /> {t('admin:email')}
          </label>
          <input
            type="email"
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="contact@ces-safi.ma"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30 flex items-center gap-1.5">
            <Globe className="w-2.5 h-2.5" /> {t('admin:website')}
          </label>
          <input
            type="url"
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.website}
            onChange={(e) => updateField('website', e.target.value)}
            placeholder="https://ces-safi.ma"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:whatsapp')}</label>
          <input
            type="tel"
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.whatsappNumber}
            onChange={(e) => updateField('whatsappNumber', e.target.value)}
            placeholder="+212 6XX..."
          />
        </div>
      </div>

      {/* Currency */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:currencySymbol')}</label>
          <input
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.currencySymbol}
            onChange={(e) => updateField('currencySymbol', e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('admin:currencyCode')}</label>
          <input
            className="w-full bg-stone-50 rounded-xl border-none p-3 text-sm font-bold text-olive focus:ring-2 focus:ring-gold"
            value={info.currencyCode}
            onChange={(e) => updateField('currencyCode', e.target.value)}
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="rounded-full px-12 py-6 text-xs uppercase tracking-widest min-w-[200px]"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : success ? (
            <Check className="w-4 h-4 mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {saving ? t('saving') : success ? t('saved') : t('save')}
        </Button>
      </div>
    </motion.div>
  );
};
