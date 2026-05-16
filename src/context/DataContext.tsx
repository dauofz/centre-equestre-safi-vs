import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, where } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { Horse, Lesson, ClubSettings, OperationType } from '../types';
import { useAuth } from './AuthContext';

interface DataContextType {
  horses: Horse[];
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
  horses: [],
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
  const [horses, setHorses] = useState<Horse[]>([]);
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

  useEffect(() => {
    // Config and Vitrine are public
    const unsubClub = onSnapshot(doc(db, 'configuration', 'settings'), (snap) => {
      if (snap.exists()) setClubSettings(snap.data() as ClubSettings);
    }, (e) => handleFirestoreError(e, OperationType.GET, 'configuration/settings'));

    const unsubGalops = onSnapshot(query(collection(db, 'galop_levels'), orderBy('order')), (snap) => {
      setGalopLevels(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleFirestoreError(e, OperationType.GET, 'galop_levels'));

    const unsubVitrine = onSnapshot(collection(db, 'showcase_settings'), (snap) => {
      let combined = {};
      snap.docs.forEach(d => {
        if (d.id.startsWith('section_')) {
          combined = { ...combined, ...d.data() };
        } else if (d.id === 'public_content') {
          // Keep as base for backward compatibility until all sections are migrated
          combined = { ...d.data(), ...combined };
        }
      });
      if (Object.keys(combined).length > 0) {
        console.log("DataContext: Vitrine Config merged from sections", combined);
        setVitrineConfig(combined);
      }
    }, (e) => handleFirestoreError(e, OperationType.GET, 'showcase_settings'));

    const unsubLanguages = onSnapshot(doc(db, 'settings', 'languages'), (snap) => {
      if (snap.exists()) setLanguageConfig(snap.data());
    }, (e) => handleFirestoreError(e, OperationType.GET, 'settings/languages'));

    const unsubNews = onSnapshot(query(collection(db, 'news'), orderBy('createdAt', 'desc')), (snap) => {
      setNews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleFirestoreError(e, OperationType.GET, 'news'));

    return () => {
      unsubClub();
      unsubGalops();
      unsubVitrine();
      unsubLanguages();
      unsubNews();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setHorses([]);
      setLessons([]);
      setBookings([]);
      setMembersList([]);
      setStocks([]);
      setTransactions([]);
      return;
    }

    const unsubHorses = onSnapshot(query(collection(db, 'horses'), orderBy('name')), (snap) => {
      setHorses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Horse)));
    }, (e) => handleFirestoreError(e, OperationType.GET, 'horses'));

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
    }, (e) => handleFirestoreError(e, OperationType.GET, 'lessons'));

    const bookingsQuery = isStaff 
      ? collection(db, 'bookings') 
      : query(collection(db, 'bookings'), where('riderId', '==', user.uid));
    
    const unsubBookings = onSnapshot(bookingsQuery, (snap) => {
      setBookings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'bookings');
    });

    const unsubMembers = isStaff 
      ? onSnapshot(collection(db, 'members'), (snap) => {
          setMembersList(snap.docs.map(d => ({ uid: d.id, ...d.data() })));
        }, (e) => handleFirestoreError(e, OperationType.GET, 'members'))
      : () => {};

    const unsubStocks = isStaff 
      ? onSnapshot(collection(db, 'stocks'), (snap) => {
          setStocks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }, (e) => handleFirestoreError(e, OperationType.GET, 'stocks'))
      : () => {};

    const unsubTrans = onSnapshot(
      isStaff 
        ? query(collection(db, 'transactions'), orderBy('date', 'desc'))
        : query(collection(db, 'transactions'), where('memberUid', '==', user.uid), orderBy('date', 'desc')),
      (snap) => {
        setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, 
      (e) => handleFirestoreError(e, OperationType.GET, 'transactions')
    );

    const unsubRoles = isStaff 
      ? onSnapshot(collection(db, 'roles'), (snap) => {
          setRoles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }, (e) => {
          console.warn('DataContext: Roles load failed:', e);
          // Don't throw for roles as they might not exist yet
          setRoles([]);
        })
      : () => {};

    return () => {
      unsubHorses();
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
      horses, lessons, news, vitrineConfig, languageConfig, clubSettings, 
      bookings, membersList, stocks, transactions, roles, galopLevels,
      loading: false 
    }}>
      {children}
    </DataContext.Provider>
  );
};
