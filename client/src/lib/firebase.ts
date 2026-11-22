import { initializeApp, type FirebaseApp } from "firebase/app";

// Only the API key is kept out of the repo; the rest of a Firebase web config is public by design.
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;

export const isFirebaseConfigured = Boolean(apiKey);

export const firebaseApp: FirebaseApp | null = apiKey
  ? initializeApp({
      apiKey,
      authDomain: "mern-estate-c6d33.firebaseapp.com",
      projectId: "mern-estate-c6d33",
      storageBucket: "mern-estate-c6d33.firebasestorage.app",
      messagingSenderId: "168973861436",
      appId: "1:168973861436:web:9c4f47deadd2fef5963939",
    })
  : null;
