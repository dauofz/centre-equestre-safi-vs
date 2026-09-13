import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { ClubSettings, OperationType } from '../../types';
import { useLoading } from './LoadingProvider';

interface ConfigDataContextType {
  clubSettings: ClubSettings | null;
  languageConfig: any;
  galopLevels: any[];
}

const ConfigDataContext = createContext<ConfigDataContextType>({
  clubSettings: null,
  languageConfig: null,
  galopLevels: [],
});

export const useConfigData = () => useContext(ConfigDataContext);

export const ConfigDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clubSettings, setClubSettings] = useState<ClubSettings | null>(null);
  const [languageConfig, setLanguageConfig] = useState<any>(null);
  const [galopLevels, setGalopLevels] = useState<any[]>([]);
  const { markLoaded } = useLoading();

  useEffect(() => {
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

    const unsubLanguages = onSnapshot(doc(db, 'settings', 'languages'), (snap) => {
      if (snap.exists()) setLanguageConfig(snap.data());
      markLoaded('languages');
    }, (e) => {
      markLoaded('languages');
      handleFirestoreError(e, OperationType.GET, 'settings/languages');
    });

    return () => {
      unsubClub();
      unsubGalops();
      unsubLanguages();
    };
  }, []);

  return (
    <ConfigDataContext.Provider value={{ clubSettings, languageConfig, galopLevels }}>
      {children}
    </ConfigDataContext.Provider>
  );
};
