import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { collection, onSnapshot, query, orderBy, doc, where } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { Lesson, ClubSettings, OperationType } from '../types';
import { useAuth } from './AuthContext';

interface DataContextType {
  lessons: Lesson[];
  news: any[];
  vitrineConfig: any;
  languageConfig: any;
  clubSettings: ClubSettings | null;
  bookings: any[];
  membersList: any[];
  stocks: any[];
  transactions: any[];
  roles: any[];
  galopLevels: any[];
  loading: boolean;
}

const DataContext = createContext<DataContextType>({
  lessons: [],
  news: [],
  vitrineConfig: null,
  languageConfig: null,
  clubSettings: null,
  bookings: [],
  membersList: [],
  stocks: [],
  transactions: [],
  roles: [],
  galopLevels: [],
  loading: true,
});

export const useData = () => useContext(DataContext);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, isStaff } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [vitrineConfig, setVitrineConfig] = useState<any>(null);
  const [languageConfig, setLanguageConfig] = useState<any>(null);
  const [clubSettings, setClubSettings] = useState<ClubSettings | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [membersList, setMembersList] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [galopLevels, setGalopLevels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedSubsystems = useRef<Set<string>>(new Set());

  const markLoaded = (name: string) => {
    loadedSubsystems.current.add(name);
    
    // Determine what we need to wait for
    const required = new Set(['club', 'galops', 'vitrine', 'languages', 'news']);
    
    if (user) {
      required.add('lessons');
      required.add('bookings');
      required.add('transactions');
      
      if (isStaff) {
        required.add('members');
        required.add('stocks');
        required.add('roles');
      }
    }
    
    // Check if all required subsystems are loaded
    const allReady = Array.from(required).every(req => loadedSubsystems.current.has(req));
    if (allReady) {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Config and Vitrine are public
    const unsubClub = onSnapshot(doc(db, 'configuration', 'settings'), (snap) => {
      if (snap.exists()) setClubSettings(snap.data() as ClubSettings);
      markLoaded('club');
    }, (e) => {
      markLoaded('club');
      handleFirestoreError(e, OperationType.GET, 'configuration/settings');
    });

    const unsubGalops = onSnapshot(query(collection(db, 'galop_levels'), orderBy('order')), (snap) => {
      setGalopLevels(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markLoaded('galops');
    }, (e) => {
      markLoaded('galops');
      handleFirestoreError(e, OperationType.GET, 'galop_levels');
    });

    // Bridge: read from both showcase_settings (legacy) AND site_sections (new)
    // Legacy components (Navbar, Footer, Hero, etc.) use vitrineConfig
    // ShowcaseManager writes to site_sections — we extract vitrineConfig-compatible fields
    let showcaseSettingsData: Record<string, any> = {};
    let siteSectionsData: Record<string, any> = {};

    const buildVitrineConfig = () => {
      const merged = { ...showcaseSettingsData, ...siteSectionsData };
      if (Object.keys(merged).length > 0) {
        setVitrineConfig(merged);
      } else {
        setVitrineConfig({});
      }
    };

    const unsubVitrine = onSnapshot(collection(db, 'showcase_settings'), (snap) => {
      let combined: Record<string, any> = {};
      snap.docs.forEach(d => {
        if (d.id.startsWith('section_')) {
          combined = { ...combined, ...d.data() };
        } else if (d.id === 'public_content') {
          combined = { ...d.data(), ...combined };
        } else {
          combined = { ...combined, ...d.data() };
        }
      });
      showcaseSettingsData = combined;
      buildVitrineConfig();
      markLoaded('vitrine');
    }, (e) => {
      markLoaded('vitrine');
      handleFirestoreError(e, OperationType.GET, 'showcase_settings');
    });

    // Also subscribe to site_sections to bridge new section data into vitrineConfig
    const unsubSiteSections = onSnapshot(
      query(collection(db, 'site_sections'), orderBy('order', 'asc')),
      (snap) => {
        const sectionData: Record<string, any> = {};
        snap.docs.forEach(d => {
          const data = d.data();
          // Extract vitrineConfig-compatible fields from sections
          const type = data.type;
          if (type === 'hero_fullscreen' || type === 'hero_slider') {
            const content = data.content || {};
            if (content.title) sectionData.heroTitle = typeof content.title === 'object' ? content.title.fr || '' : content.title;
            if (content.subtitle) sectionData.heroSlogan = typeof content.subtitle === 'object' ? content.subtitle.fr || '' : content.subtitle;
            if (data.media?.url) sectionData.heroImage = data.media.url;
            if (data.media?.urls) sectionData.heroSlides = data.media.urls;
          }
          if (type === 'footer_modular') {
            const content = data.content || {};
            if (content.title) sectionData.heroTitle = typeof content.title === 'object' ? content.title.fr || '' : content.title;
            if (data.media?.url) sectionData.logoUrl = data.media.url;
            if (content.brandSlogan) sectionData.footerDesc = typeof content.brandSlogan === 'object' ? content.brandSlogan.fr || '' : content.brandSlogan;
            if (content.copyright) sectionData.footerCopyright = typeof content.copyright === 'object' ? content.copyright.fr || '' : content.copyright;
            if (content.contact) {
              sectionData.footerAddress = content.contact.address;
              sectionData.phone = content.contact.phone;
              sectionData.email = content.contact.email;
              sectionData.whatsappNumber = content.contact.whatsapp;
              sectionData.website = content.contact.website;
            }
            if (content.socials) {
              sectionData.instagramLink = content.socials.instagram;
              sectionData.facebookLink = content.socials.facebook;
              sectionData.youtubeLink = content.socials.youtube;
            }
            if (content.brandSlogan) sectionData.footerDesc = typeof content.brandSlogan === 'object' ? content.brandSlogan.fr || '' : content.brandSlogan;
            if (content.copyright) sectionData.footerCopyright = typeof content.copyright === 'object' ? content.copyright.fr || '' : content.copyright;
          }
          if (type === 'pricing_tiers') {
            const items = (data.content?.items || []).map((item: any) => ({
              title: typeof item.title === 'object' ? item.title.fr || '' : item.title,
              price: item.price,
              period: typeof item.period === 'object' ? item.period.fr || '' : item.period,
              features: (item.features || []).map((f: any) => typeof f === 'object' ? f.fr || '' : f),
            }));
            if (items.length > 0) sectionData.pricing = items;
          }
          if (type === 'bento_services') {
            const content = data.content || {};
            if (content.title) sectionData.servicesTitle = typeof content.title === 'object' ? content.title.fr || '' : content.title;
          }
          // Extract media URLs for legacy components
          if (data.media?.url) {
            sectionData[`${type}_image`] = data.media.url;
          }
        });
        siteSectionsData = sectionData;
        buildVitrineConfig();
      },
      (e) => {
        handleFirestoreError(e, OperationType.GET, 'site_sections');
      }
    );

    const unsubLanguages = onSnapshot(doc(db, 'settings', 'languages'), (snap) => {
      if (snap.exists()) setLanguageConfig(snap.data());
      markLoaded('languages');
    }, (e) => {
      markLoaded('languages');
      handleFirestoreError(e, OperationType.GET, 'settings/languages');
    });

    const unsubNews = onSnapshot(query(collection(db, 'news'), orderBy('createdAt', 'desc')), (snap) => {
      setNews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markLoaded('news');
    }, (e) => {
      markLoaded('news');
      handleFirestoreError(e, OperationType.GET, 'news');
    });

    return () => {
      unsubClub();
      unsubGalops();
      unsubVitrine();
      unsubSiteSections();
      unsubLanguages();
      unsubNews();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setLessons([]);
      setBookings([]);
      setMembersList([]);
      setStocks([]);
      setTransactions([]);
      
      // If there is no user, we are fully loaded if public is loaded
      const authKeys = ['lessons', 'bookings', 'transactions', 'members', 'stocks', 'roles'];
      authKeys.forEach(k => loadedSubsystems.current.delete(k));
      
      const required = ['club', 'galops', 'vitrine', 'languages', 'news'];
      const allPublicLoaded = required.every(k => loadedSubsystems.current.has(k));
      if (allPublicLoaded) {
        setLoading(false);
      }
      return;
    }

    const unsubLessons = onSnapshot(query(collection(db, 'lessons'), orderBy('start')), (snap) => {
      setLessons(snap.docs.map(d => {
        const data = d.data();
        return { 
          id: d.id, 
          ...data,
          start: data.start?.toDate?.() || data.start,
          end: data.end?.toDate?.() || data.end
        } as Lesson;
      }));
      markLoaded('lessons');
    }, (e) => {
      markLoaded('lessons');
      handleFirestoreError(e, OperationType.GET, 'lessons');
    });

    const bookingsQuery = isStaff 
      ? collection(db, 'bookings') 
      : query(collection(db, 'bookings'), where('riderId', '==', user.uid));
    
    const unsubBookings = onSnapshot(bookingsQuery, (snap) => {
      setBookings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markLoaded('bookings');
    }, (e) => {
      markLoaded('bookings');
      handleFirestoreError(e, OperationType.GET, 'bookings');
    });

    const unsubMembers = isStaff 
      ? onSnapshot(collection(db, 'members'), (snap) => {
          setMembersList(snap.docs.map(d => ({ uid: d.id, ...d.data() })));
          markLoaded('members');
        }, (e) => {
          markLoaded('members');
          handleFirestoreError(e, OperationType.GET, 'members');
        })
      : () => {};

    const unsubStocks = isStaff 
      ? onSnapshot(collection(db, 'stocks'), (snap) => {
          setStocks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
          markLoaded('stocks');
        }, (e) => {
          markLoaded('stocks');
          handleFirestoreError(e, OperationType.GET, 'stocks');
        })
      : () => {};

    const unsubTrans = onSnapshot(
      isStaff 
        ? query(collection(db, 'transactions'), orderBy('date', 'desc'))
        : query(collection(db, 'transactions'), where('memberUid', '==', user.uid), orderBy('date', 'desc')),
      (snap) => {
        setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        markLoaded('transactions');
      }, 
      (e) => {
        markLoaded('transactions');
        handleFirestoreError(e, OperationType.GET, 'transactions');
      }
    );

    const unsubRoles = isStaff 
      ? onSnapshot(collection(db, 'roles'), (snap) => {
          setRoles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
          markLoaded('roles');
        }, (e) => {
          console.warn('DataContext: Roles load failed:', e);
          setRoles([]);
          markLoaded('roles');
        })
      : () => {};

    return () => {
      unsubLessons();
      unsubBookings();
      unsubMembers();
      unsubStocks();
      unsubTrans();
      unsubRoles();
    };
  }, [user, isAdmin, isStaff]);

  return (
    <DataContext.Provider value={{ 
      lessons, news, vitrineConfig, languageConfig, clubSettings, 
      bookings, membersList, stocks, transactions, roles, galopLevels,
      loading 
    }}>
      {children}
    </DataContext.Provider>
  );
};
