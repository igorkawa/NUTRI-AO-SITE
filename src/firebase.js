import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDPlxr2efaF4j2g02TXcksGVt5j-hX7AKg",
  authDomain: "nutricaopro-app.firebaseapp.com",
  projectId: "nutricaopro-app",
  storageBucket: "nutricaopro-app.firebasestorage.app",
  messagingSenderId: "764509224809",
  appId: "1:764509224809:web:68888920d4d741fa1bc7f8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
