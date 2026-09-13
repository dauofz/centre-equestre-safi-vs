import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { Horse, Lesson, OperationType } from '../../types';
import { useAuth } from '../AuthContext';
import { useLoading } from './LoadingProvider';

interface PlanningContextType {
  lessons: Lesson[];
  bookings: any[];
}

const PlanningContext = createContext<PlanningContextType>({
  lessons: [],
  bookings: [],
});

export const usePlanningData = () => useContext(PlanningContext);

export const PlanningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isStaff } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const { markLoaded } = useLoading();

  useEffect(() => {
    if (!user) {
      setLessons([]);
      setBookings([]);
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

    return () => {
      unsubLessons();
      unsubBookings();
    };
  }, [user, isStaff]);

  return (
    <PlanningContext.Provider value={{ lessons, bookings }}>
      {children}
    </PlanningContext.Provider>
  );
};
