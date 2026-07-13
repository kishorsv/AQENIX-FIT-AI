import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAucDv5yjj9txTgD5Xhlts8O98w5fRt0og",
  authDomain: "savvy-yucca-r4dh4.firebaseapp.com",
  projectId: "savvy-yucca-r4dh4",
  storageBucket: "savvy-yucca-r4dh4.firebasestorage.app",
  messagingSenderId: "181315851322",
  appId: "1:181315851322:web:01c5bfe08665278fa21103"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore with the custom database ID provided in the configuration
export const db = getFirestore(app, "ai-studio-ayqenixfitai-39ce357b-230a-4b7e-92d5-61e89c18f7b6");

// Export Auth Providers
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});
