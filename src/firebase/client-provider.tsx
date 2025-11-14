'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeApp, FirebaseApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

// This component ensures Firebase is initialized once on the client-side.
export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  
  const firebaseServices = useMemo(() => {
    // We check for window to ensure this only runs on the client
    if (typeof window === 'undefined') {
      return { app: null, auth: null, firestore: null };
    }
    
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    return { app, auth, firestore };
  }, []);

  // If services are not ready (i.e., on the server), we can render null or a loader
  if (!firebaseServices.app || !firebaseServices.auth || !firebaseServices.firestore) {
    return null;
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.app}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
