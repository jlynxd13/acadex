import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCkt-peVITcG4lV56Auf7ObjYqaC-5dqbU",
  authDomain: "exam-scheduler-e46ae.firebaseapp.com",
  projectId: "exam-scheduler-e46ae",
  storageBucket: "exam-scheduler-e46ae.appspot.com", // ✅ CORRECT
  messagingSenderId: "1018731769616",
  appId: "1:1018731769616:web:4804c9e55d1d743302bf95",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
