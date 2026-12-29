import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

function firebaseConfig() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  };
}

let _app: FirebaseApp | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!_app) {
    _app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig());
  }
  return _app;
}

function lazyService<T extends object>(getter: () => T): T {
  return new Proxy({} as T, {
    get(_target, prop) {
      const service = getter();
      const value = Reflect.get(service, prop, service);
      return typeof value === 'function' ? value.bind(service) : value;
    },
    set(_target, prop, value) {
      const service = getter();
      return Reflect.set(service, prop, value, service);
    },
    has(_target, prop) {
      return prop in getter();
    },
  });
}

// Services are created on first use so tests and offline startup do not
// require Firebase environment variables merely to import local modules.
export const app: FirebaseApp = lazyService(getFirebaseApp);
export const auth: Auth = lazyService(() => getAuth(getFirebaseApp()));
export const firestore: Firestore = lazyService(() => getFirestore(getFirebaseApp()));
export const storage: FirebaseStorage = lazyService(() => getStorage(getFirebaseApp()));
export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY
  || 'BNeVSdAYw1t5Y_aZcZiRUaoDS2eWp8-vMHMbhkHdNSz7xJjhCIwDITJl4C1aW-8pbo3WIaAgWjzREIaZJVU0m74';
