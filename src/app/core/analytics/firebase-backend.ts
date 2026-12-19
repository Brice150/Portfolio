import type { FirebaseApp } from 'firebase/app';
import type {
  AdminUser,
  AnalyticsBackend,
  AnalyticsDay,
  AnalyticsHit,
} from './analytics-backend';
import type { FirebaseConfig } from './firebase.config';

const COLLECTION = 'analytics';

const counters = (value: unknown): Record<string, number> =>
  value && typeof value === 'object' ? (value as Record<string, number>) : {};

/**
 * Adaptateur fin autour du SDK Firebase, chargé par import dynamique : rien
 * n'entre dans le bundle initial. Firestore « lite » (sans cache ni temps
 * réel) suffit pour incrémenter et relire des compteurs.
 */
export const createFirebaseBackend = (
  config: FirebaseConfig,
  adminUid: string,
): AnalyticsBackend => {
  let app: Promise<FirebaseApp> | undefined;

  const firebaseApp = (): Promise<FirebaseApp> =>
    (app ??= import('firebase/app').then(
      ({ getApps, initializeApp }) => getApps()[0] ?? initializeApp(config),
    ));

  const firestore = async () => {
    const [lite, instance] = await Promise.all([
      import('firebase/firestore/lite'),
      firebaseApp(),
    ]);

    return { lite, db: lite.getFirestore(instance) };
  };

  const auth = async () => {
    const [module, instance] = await Promise.all([
      import('firebase/auth'),
      firebaseApp(),
    ]);

    return { module, auth: module.getAuth(instance) };
  };

  return {
    enabled: config.apiKey.length > 0,
    adminUid,

    async record(day: string, hit: AnalyticsHit): Promise<void> {
      const { lite, db } = await firestore();
      const one = lite.increment(1);
      const data: Record<string, unknown> = {};

      if (hit.visit) data['visits'] = one;
      if (hit.source) data['sources'] = { [hit.source]: one };
      if (hit.page) data['pages'] = { [hit.page]: one };
      if (hit.click) data['clicks'] = { [hit.click]: one };
      if (hit.engaged) data['engaged'] = one;
      if (hit.landing) data['landings'] = { [hit.landing]: one };
      if (hit.device) data['devices'] = { [hit.device]: one };
      if (hit.lang) data['langs'] = { [hit.lang]: one };
      if (hit.conversion) data['conversions'] = { [hit.conversion]: one };

      await lite.setDoc(lite.doc(db, COLLECTION, day), data, { merge: true });
    },

    async load(from: string, to: string): Promise<AnalyticsDay[]> {
      const { lite, db } = await firestore();
      const snapshot = await lite.getDocs(
        lite.query(
          lite.collection(db, COLLECTION),
          lite.where(lite.documentId(), '>=', from),
          lite.where(lite.documentId(), '<=', to),
        ),
      );

      return snapshot.docs.map((document) => {
        const data = document.data();

        return {
          day: document.id,
          visits: typeof data['visits'] === 'number' ? data['visits'] : 0,
          pages: counters(data['pages']),
          sources: counters(data['sources']),
          clicks: counters(data['clicks']),
          engaged: typeof data['engaged'] === 'number' ? data['engaged'] : 0,
          landings: counters(data['landings']),
          devices: counters(data['devices']),
          langs: counters(data['langs']),
          conversions: counters(data['conversions']),
        };
      });
    },

    async currentUser(): Promise<AdminUser | null> {
      const { auth: instance } = await auth();
      await instance.authStateReady();
      const user = instance.currentUser;

      return user ? { uid: user.uid, email: user.email } : null;
    },

    async signInWithGoogle(): Promise<AdminUser> {
      const { module, auth: instance } = await auth();
      const provider = new module.GoogleAuthProvider();
      // Toujours proposer le choix du compte : on peut en avoir plusieurs.
      provider.setCustomParameters({ prompt: 'select_account' });
      const { user } = await module.signInWithPopup(instance, provider);

      return { uid: user.uid, email: user.email };
    },

    async deleteCurrentUser(): Promise<void> {
      const { module, auth: instance } = await auth();
      const user = instance.currentUser;

      if (!user) return;
      if (user.uid === adminUid) throw new Error('admin-protected');

      await module.deleteUser(user);
    },

    async signOut(): Promise<void> {
      const { module, auth: instance } = await auth();
      await module.signOut(instance);
    },
  };
};
