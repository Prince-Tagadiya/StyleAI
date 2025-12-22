
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, setDoc, getDoc, updateDoc, deleteDoc, query, where, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDcDOoBRR6xh_XMnisJEmdltM9e6GXrPE4",
  authDomain: "styleai-cb1bc.firebaseapp.com",
  projectId: "styleai-cb1bc",
  storageBucket: "styleai-cb1bc.firebasestorage.app",
  messagingSenderId: "639219781772",
  appId: "1:639219781772:web:47cb2876df096294a1aba9",
  measurementId: "G-T1XH9LY4EN"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Required scopes for Google Drive integration
googleProvider.addScope('https://www.googleapis.com/auth/drive.file');
googleProvider.setCustomParameters({ 
  prompt: 'select_account',
  access_type: 'offline'
});

import { getStorage, ref, uploadString, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

export const storage = getStorage(app);

export { 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  signOut, 
  onAuthStateChanged, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  GoogleAuthProvider,
  ref,
  uploadString,
  getDownloadURL
};
