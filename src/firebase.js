import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDldi2-MF0VqWjK3UPWeNOIiEyoQW-3-TU",
  authDomain: "solyminxorders.firebaseapp.com",
  projectId: "solyminxorders",
  storageBucket: "solyminxorders.firebasestorage.app",
  messagingSenderId: "994917582438",
  appId: "1:994917582438:web:2c7fc3a44acc098b9d0fa7",
  measurementId: "G-23BQ4CG015"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
