import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

// Support named firestore database ID from config if present
const databaseId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? firebaseConfig.firestoreDatabaseId
  : undefined;

export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);

// Realtime Firestore helpers for User & Progress
export async function saveUserToFirestore(user: {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider?: string;
  createdAt: string;
  lastLoginAt: string;
  lastCourseId?: string;
  lastUnitIndexMap?: Record<string, number>;
}) {
  try {
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, {
      ...user,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.warn('Firestore user save warning (fallback to localStorage):', err);
  }
}

export async function saveUserLastStateToFirestore(userId: string, courseId: string, unitIndex: number) {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      lastCourseId: courseId,
      [`lastUnitIndexMap.${courseId}`]: unitIndex,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.warn('Firestore last state save warning:', err);
  }
}

export async function loadUserDataFromFirestore(userId: string): Promise<Record<string, any> | null> {
  try {
    const userRef = doc(db, 'users', userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data();
    }
  } catch (err) {
    console.warn('Firestore user load warning:', err);
  }
  return null;
}

export async function saveProgressToFirestore(userId: string, courseId: string, progressMap: Record<string, any>) {
  try {
    const progressRef = doc(db, 'users', userId, 'progress', courseId);
    await setDoc(progressRef, {
      courseId,
      progressMap,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.warn('Firestore progress save warning (fallback to localStorage):', err);
  }
}

export async function loadProgressFromFirestore(userId: string, courseId: string): Promise<Record<string, any> | null> {
  try {
    const progressRef = doc(db, 'users', userId, 'progress', courseId);
    const snap = await getDoc(progressRef);
    if (snap.exists()) {
      const data = snap.data();
      return data.progressMap || null;
    }
  } catch (err) {
    console.warn('Firestore progress load warning (fallback to localStorage):', err);
  }
  return null;
}
