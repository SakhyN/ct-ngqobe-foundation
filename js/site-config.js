/* =========================================================
   C.T. NGQOBE CHORAL FOUNDATION — SITE CONFIG
   ---------------------------------------------------------
   DEMO_MODE = true  → events stored in localStorage (works
                       immediately, no setup, per-device).
   DEMO_MODE = false → events stored in Firebase Firestore
                       (real-time across all visitors).
   To go live: create a Firebase project, enable Firestore,
   paste your web app config below, set DEMO_MODE to false,
   and upload. Nothing else changes.
   ========================================================= */
var SITE_CONFIG = window.SITE_CONFIG = {
    DEMO_MODE: true,

    // Admin PIN for events-admin.html (change this!)
    ADMIN_PIN: "2026",

    // WhatsApp number for RSVPs (international format, no +)
    WHATSAPP: "27822942066",

    // Firestore collection name
    EVENTS_COLLECTION: "events",

    firebase: {
        apiKey: "PASTE_YOUR_API_KEY",
        authDomain: "PASTE_YOUR_PROJECT.firebaseapp.com",
        projectId: "PASTE_YOUR_PROJECT_ID",
        storageBucket: "PASTE_YOUR_PROJECT.appspot.com",
        messagingSenderId: "PASTE_SENDER_ID",
        appId: "PASTE_APP_ID"
    }
};
