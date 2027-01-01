/* online/firebase-config.js: the address of the Firebase project (public by nature, not a secret) */
/* =====================================================================
   FIREBASE — which Firebase project the online features connect to.
   This web config is a public identifier, not a secret: access is
   protected by the Realtime Database rules and Firebase login.
   The key itself only works from the game's website (set in the Google
   Cloud console).
   Analytics is left out on purpose: the game does not track players.
   ===================================================================== */
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDMXQ51rtV7jHTMgBpV9LOQ-oOnByi1rHo',
  authDomain: 'knight-s-path9.firebaseapp.com',
  databaseURL: 'https://knight-s-path9-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'knight-s-path9',
  storageBucket: 'knight-s-path9.firebasestorage.app',
  messagingSenderId: '505544449570',
  appId: '1:505544449570:web:5b7a05d48c4836c88ab47b'
};
