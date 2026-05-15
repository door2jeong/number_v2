'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  type Auth,
  initializeAuth,
  getAuth,
  browserLocalPersistence,
  browserSessionPersistence,
  indexedDBLocalPersistence,
  browserPopupRedirectResolver
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyD3ZKIojuRdVgqefejmLCZhm6prfUKQ4j4',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'ai-studio-applet-webapp-47f88.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'ai-studio-applet-webapp-47f88',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'ai-studio-applet-webapp-47f88.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '1010780024633',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:1010780024633:web:2194fd57fc7a1c62e782e8'
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
let authInstance: Auth;

try {
  authInstance = initializeAuth(app, {
    persistence: [
      indexedDBLocalPersistence,
      browserLocalPersistence,
      browserSessionPersistence
    ],
    popupRedirectResolver: browserPopupRedirectResolver
  });
} catch {
  // Auth may already be initialized during HMR; re-use existing instance.
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);
