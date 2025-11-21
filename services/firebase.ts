import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../constants';

// Check if config is valid
const isConfigValid = FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey.length > 0;

export let auth: any = null;
export let db: any = null;
export let googleProvider: any = null;
export const isDemoMode = !isConfigValid;

if (isConfigValid) {
  try {
    const app = initializeApp(FIREBASE_CONFIG);
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
  } catch (e) {
    console.warn("Firebase initialization failed, falling back to demo mode.", e);
  }
} else {
  console.log("Running in Demo Mode (localStorage)");
}