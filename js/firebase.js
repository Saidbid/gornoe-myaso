
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDCkCZhiGBmi_6jRGgLt2CAzBRnixrHrbk",
  authDomain: "gornmyasonew.firebaseapp.com",
  projectId: "gornmyasonew",
  storageBucket: "gornmyasonew.firebasestorage.app",
  messagingSenderId: "795107897327",
  appId: "1:795107897327:web:af39bfaf45f5f184a3d01a",
  measurementId: "G-42FMFYL1XX"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc
};
