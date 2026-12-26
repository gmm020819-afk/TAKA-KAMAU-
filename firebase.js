/* =========================================================
   ORIGINAL FIREBASE & USER PANEL LOGIC
   ========================================================= */
const firebaseConfig = {
  apiKey: "AIzaSyDKxqaITKmbx8DiaPzJMBxqNMCAwfWBw7o",
  authDomain: "inkam-saib.firebaseapp.com",
  databaseURL: "https://inkam-saib-default-rtdb.firebaseio.com",
  projectId: "inkam-saib",
  storageBucket: "inkam-saib.firebasestorage.app",
  messagingSenderId: "100220922248",
  appId: "1:100220922248:web:a06c746f674120fc6eb23d",
  measurementId: "G-3DC1R3MJXE"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let current = null,
    uid = null,
    settings = {},
    tasks = {},
    notifications = {},
    methodName = "bKash",
    toastTimer,
    activeTask = null,
    taskTimer = null,
    taskStartedAt = 0,
    notificationsLoaded = false,
    noticeShownForSession = false;

const $ = id => document.getElementById(id),
      money = x => Number(x || 0).toFixed(2);