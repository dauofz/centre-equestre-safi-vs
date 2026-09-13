import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { useLoading } from './LoadingProvider';

interface ShowcaseDataContextType {
  vitrineConfig: any;
  news: any[];
}

const ShowcaseDataContext = createContext<ShowcaseDataContextType>({
  vitrineConfig: null,
  news: [],
});

export const useShowcaseData = () => useContext(ShowcaseDataContext);

export const ShowcaseDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vitrineConfig, setVitrineConfig] = useState<any>(null);
  const [news, setNews] = useState<any[]>([]);
  const { markLoaded } = useLoading();

  useEffect(() => {
    const unsubVitrine = onSnapshot(collection(db, 'showcase_settings'), (snap) => {
      let combined: Record<string, any> = {};
      snap.docs.forEach(d => {
        if (d.id.startsWith('section_')) {
          combined = { ...combined, ...d.data() };
        } else if (d.id === 'public_content') {
          combined = { ...d.data(), ...combined };
        }
      });
      if (Object.keys(combined).length > 0) {
        setVitrineConfig(combined);
      } else {
        setVitrineConfig({});
      }
      markLoaded('vitrine');
    }, (e) => {
      markLoaded('vitrine');
      handleFirestoreError(e, OperationType.GET, 'showcase_settings');
    });

    const unsubNews = onSnapshot(query(collection(db, 'news'), orderBy('createdAt', 'desc')), (snap) => {
      setNews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markLoaded('news');
    }, (e) => {
      markLoaded('news');
      handleFirestoreError(e, OperationType.GET, 'news');
    });

    return () => {
      unsubVitrine();
      unsubNews();
    };
  }, []);

  return (
    <ShowcaseDataContext.Provider value={{ vitrineConfig, news }}>
      {children}
    </ShowcaseDataContext.Provider>
  );
};
