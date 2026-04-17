// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional

import { getAuth } from "firebase/auth";
import {
  doc,
  getDoc,
  getFirestore,
} from "firebase/firestore";

import {
  getStorage,
} from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyC-GvFBJdQylrSXSHbHrjhc96v0IW8fZAI",
  authDomain: "cvtuner-edjobster.firebaseapp.com",
  projectId: "cvtuner-edjobster",
  storageBucket: "gs://cvtuner-edjobster.firebasestorage.app",
  messagingSenderId: "528331701202",
  appId: "1:528331701202:web:51394a947132bea502e60b",
  measurementId: "G-0VF658BX55"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth();
const db = getFirestore(app);
const storage = getStorage(app);

export const isUserLoggedIn = auth.currentUser != null;
export { app, auth, db, analytics, storage };

export const getUserFromDatabase = async (email) => {
  try {
    const docRef = doc(db, "users", email);
    const docSnap = await getDoc(docRef);
    return docSnap.data();
  } catch (error) {
    console.log(error);
    return undefined;
  }
};