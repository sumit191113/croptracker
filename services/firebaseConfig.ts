import firebase from "firebase/compat/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyALCuAEfJjgmxeip41Dji6HUEKIosi0Aik",
  authDomain: "milkrecordapp.firebaseapp.com",
  databaseURL: "https://milkrecordapp-default-rtdb.firebaseio.com",
  projectId: "milkrecordapp",
  storageBucket: "milkrecordapp.firebasestorage.app",
  messagingSenderId: "797212369388",
  appId: "1:797212369388:web:5e082b93ad9e23bbf3a0c9"
};

const app = firebase.initializeApp(firebaseConfig);
export const db = getDatabase(app as any);