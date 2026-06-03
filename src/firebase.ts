import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "sparkcouples-4b377.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "sparkcouples-4b377",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "sparkcouples-4b377.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "544870324012",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "1:544870324012:web:da470375de351839793e89",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? "G-7S8C48H3KG"
};

export const firebaseReady = Boolean(firebaseConfig.apiKey);
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
