import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const dbId: string | undefined = (firebaseConfig as any).firestoreDatabaseId;
// Firebase Auth provides the trusted client session used by Firestore Security Rules.
export const auth = getAuth(app);
// getFirestore's 2nd arg must be a string when provided; fall back to default DB.
export const db = dbId ? getFirestore(app, dbId) : getFirestore(app);
