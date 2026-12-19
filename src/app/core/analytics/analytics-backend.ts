import { InjectionToken } from '@angular/core';
import { createFirebaseBackend } from './firebase-backend';
import { ADMIN_UID, firebaseConfig } from './firebase.config';

/** Ce qu'une action du visiteur ajoute aux compteurs du jour. */
export interface AnalyticsHit {
  /** Première page de la session : compte une visite. */
  visit?: boolean;
  source?: string;
  page?: string;
  click?: string;
  /** Page d'arrivée, appareil et langue : notés avec la visite. */
  landing?: string;
  device?: string;
  lang?: string;
  /** Visite qui a vu une deuxième page ou cliqué : comptée une fois. */
  engaged?: boolean;
  /** Action clé rapportée à l'origine de la visite : `linkedin__cv`. */
  conversion?: string;
}

/** Compteurs d'une journée, tels que stockés dans `analytics/{AAAA-MM-JJ}`. */
export interface AnalyticsDay {
  day: string;
  visits: number;
  pages: Record<string, number>;
  sources: Record<string, number>;
  clicks: Record<string, number>;
  /** Compteurs ajoutés après la mise en service : absents des premiers jours. */
  engaged?: number;
  landings?: Record<string, number>;
  devices?: Record<string, number>;
  langs?: Record<string, number>;
  conversions?: Record<string, number>;
}

/** Compte connecté sur la page admin. */
export interface AdminUser {
  uid: string;
  email: string | null;
}

/**
 * Accès aux compteurs et à la connexion admin. L'implémentation Firebase est
 * chargée à la demande : le SDK ne pèse ni sur le premier affichage ni sur
 * les tests.
 */
export interface AnalyticsBackend {
  /** Faux tant que la configuration Firebase n'est pas renseignée. */
  readonly enabled: boolean;
  /** Seul compte admis sur la page admin (le même que dans `firestore.rules`). */
  readonly adminUid: string;
  record(day: string, hit: AnalyticsHit): Promise<void>;
  load(from: string, to: string): Promise<AnalyticsDay[]>;
  /** Session admin restaurée, ou null. */
  currentUser(): Promise<AdminUser | null>;
  /** Fenêtre de connexion Google ; seules les règles Firestore décident de l'accès. */
  signInWithGoogle(): Promise<AdminUser>;
  signOut(): Promise<void>;
  /** Supprime le compte connecté, créé par Firebase à la première connexion. */
  deleteCurrentUser(): Promise<void>;
}

export const ANALYTICS_BACKEND = new InjectionToken<AnalyticsBackend>(
  'ANALYTICS_BACKEND',
  {
    providedIn: 'root',
    factory: () => createFirebaseBackend(firebaseConfig, ADMIN_UID),
  },
);

/** Jour au fuseau de Paris (AAAA-MM-JJ), qui sert d'identifiant de document. */
export const analyticsDay = (date: Date = new Date()): string =>
  new Intl.DateTimeFormat('fr-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
