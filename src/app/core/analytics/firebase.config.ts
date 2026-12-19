/**
 * Configuration web du projet Firebase `portfolio-brice` (console Firebase >
 * Paramètres du projet > Vos applications > Web). Ces valeurs sont publiques
 * par nature : la protection vient des règles Firestore (`firestore.rules`).
 *
 * Tant que `apiKey` est vide, le suivi est désactivé et la page admin
 * l'indique : le site fonctionne normalement.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyBKdlpQJQfEp_3DG7Mak5kv_9LE2401hCs',
  authDomain: 'portfolio-brice.firebaseapp.com',
  projectId: 'portfolio-brice',
  storageBucket: 'portfolio-brice.firebasestorage.app',
  messagingSenderId: '761514454449',
  appId: '1:761514454449:web:3649b8de530bbb73dd6190',
};

export type FirebaseConfig = typeof firebaseConfig;

/**
 * UID du compte Google admin (console Firebase > Authentication). Doit rester
 * identique à celui de `firestore.rules`, qui seul protège réellement les données.
 */
export const ADMIN_UID = 'edOKVzAdgyU8eSFGstLKWG3qucu1';
