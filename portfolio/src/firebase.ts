import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "shrutikhungar",
  appId: "1:209460197726:web:7937d78d3bc1ca5235f7cf",
  storageBucket: "shrutikhungar.firebasestorage.app",
  apiKey: "AIzaSyDOzldjlduHXXlPmChDPCJMbN_h1wvtPV8",
  authDomain: "shrutikhungar.firebaseapp.com",
  messagingSenderId: "209460197726",
  measurementId: "G-PZ1EDCTJHF"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
