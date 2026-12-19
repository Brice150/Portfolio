/**
 * Configuration web du projet Firebase `portfolio-brice` (console Firebase >
 * Paramètres du projet > Vos applications > Web). Ces valeurs sont publiques
 * par nature : la protection vient des règles Firestore (`firestore.rules`).
 *
 * Tant que `apiKey` est vide, le suivi est désactivé et la page admin
 * l'indique : le site fonctionne normalement.
 */
export const firebaseConfig = {
  apiKey: '',
  authDomain: 'portfolio-brice.firebaseapp.com',
  projectId: 'portfolio-brice',
  storageBucket: 'portfolio-brice.firebasestorage.app',
  messagingSenderId: '',
  appId: '',
};

export type FirebaseConfig = typeof firebaseConfig;
