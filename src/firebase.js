import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAUh1Z-Ewx7uIPiF0DxgEXw_I304kiL3XY",
  authDomain: "lldmcantos-a5189.firebaseapp.com",
  projectId: "lldmcantos-a5189",
  storageBucket: "lldmcantos-a5189.firebasestorage.app",
  messagingSenderId: "850159688523",
  appId: "1:850159688523:web:dccea193f4a9eb1fbbe6ce",
  measurementId: "G-298R7WSQTJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
