import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAPcuuLrjLuVUID1v5bqZR__b0Ik35VI38",
  authDomain: "mok-90655.firebaseapp.com",
  databaseURL: "https://mok-90655-default-rtdb.firebaseio.com",
  projectId: "mok-90655",
  storageBucket: "mok-90655.firebasestorage.app",
  messagingSenderId: "1060204507045",
  appId: "1:1060204507045:web:64b95ec7a6b0dde851424c"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);