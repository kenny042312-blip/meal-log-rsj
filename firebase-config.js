/**
 * Shared Cloud Sync Configuration (Firebase Firestore — Free Spark Plan)
 *
 * When published on GitHub Pages, paste your free Firebase Web App config below
 * so every Rugby School Japan student you send the link to can upload meal photos,
 * add 1-5 star ratings, and post auto-filtered comments in real time across devices!
 *
 * Leave these strings empty for local preview mode (uses local Express server).
 */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyA76zlvdJVJvmGBm7wcF6IZaDHM6ErQZBU',
  authDomain: 'rsj-meal-log.firebaseapp.com',
  projectId: 'rsj-meal-log',
  storageBucket: 'rsj-meal-log.firebasestorage.app',
  messagingSenderId: '177325869635',
  appId: '1:177325869635:web:e6c13fadaf3e073b7022f6',
};

export function isFirebaseConfigured() {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);
}
