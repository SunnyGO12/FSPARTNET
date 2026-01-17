// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

// TODO: Replace the following with your app's Firebase project configuration
// See: https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
  apiKey: "AIzaSyBMfhCO1ZvJmlLG5WYz5cMkIGx1nvTKyME",
  authDomain: "fspartnet.firebaseapp.com",
  databaseURL: "https://fspartnet-default-rtdb.firebaseio.com",
  projectId: "fspartnet",
  storageBucket: "fspartnet.firebasestorage.app",
  messagingSenderId: "241331705957",
  appId: "1:241331705957:web:b8a54fa406660cf2984e8c",
  measurementId: "G-QEKE6T4P8P"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };

