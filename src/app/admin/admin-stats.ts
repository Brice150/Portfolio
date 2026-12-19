import { AnalyticsDay } from '../core/analytics/analytics-backend';

/** Cumul des compteurs de plusieurs jours. */
export interface Totals {
  visits: number;
  /** Visites notées avec leur appareil : base du taux de rebond. */
  trackedVisits: number;
  engaged: number;
  pages: Record<string, number>;
  sources: Record<string, number>;
  clicks: Record<string, number>;
  landings: Record<string, number>;
  devices: Record<string, number>;
  langs: Record<string, number>;
  conversions: Record<string, number>;
}

const sumInto = (
  target: Record<string, number>,
  source: Record<string, number> = {},
) => {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] ?? 0) + value;
  }
};

export const sum = (counters: Record<string, number>): number =>
  Object.values(counters).reduce((total, value) => total + value, 0);

export const aggregate = (days: AnalyticsDay[]): Totals => {
  const totals: Totals = {
    visits: 0,
    trackedVisits: 0,
    engaged: 0,
    pages: {},
    sources: {},
    clicks: {},
    landings: {},
    devices: {},
    langs: {},
    conversions: {},
  };

  for (const day of days) {
    totals.visits += day.visits;
    totals.engaged += day.engaged ?? 0;
    totals.trackedVisits += sum(day.devices ?? {});
    sumInto(totals.pages, day.pages);
    sumInto(totals.sources, day.sources);
    sumInto(totals.clicks, day.clicks);
    sumInto(totals.landings, day.landings);
    sumInto(totals.devices, day.devices);
    sumInto(totals.langs, day.langs);
    sumInto(totals.conversions, day.conversions);
  }

  return totals;
};

/**
 * Part des visites restées sur une seule page, sans clic. Calculée sur les
 * seules visites notées depuis la mise en service de ce compteur.
 */
export const bounceRate = (totals: Totals): number | null =>
  totals.trackedVisits
    ? Math.max(0, Math.round((1 - totals.engaged / totals.trackedVisits) * 100))
    : null;

export interface Delta {
  text: string;
  /** Sens favorable ou non, pour la couleur. */
  good: boolean;
}

/** Évolution par rapport à la période précédente, en %. */
export const percentDelta = (
  current: number,
  previous: number,
): Delta | null => {
  if (!previous) return current ? { text: 'nouveau', good: true } : null;

  const change = Math.round(((current - previous) / previous) * 100);
  return { text: `${change > 0 ? '+' : ''}${change} %`, good: change >= 0 };
};

/** Écart en points, pour un taux où la baisse est souhaitable. */
export const pointsDelta = (
  current: number | null,
  previous: number | null,
): Delta | null => {
  if (current === null || previous === null) return null;

  const change = current - previous;
  return { text: `${change > 0 ? '+' : ''}${change} pts`, good: change <= 0 };
};

export interface SourceRow {
  key: string;
  label: string;
  visits: number;
  cv: number;
  contact: number;
}

/** Chaque origine avec les visites qui ont mené au CV ou à un message. */
export const sourceRows = (
  totals: Totals,
  label: (key: string) => string,
): SourceRow[] => {
  const keys = new Set(Object.keys(totals.sources));
  const conversion = (key: string, action: string) =>
    totals.conversions[`${key}__${action}`] ?? 0;

  for (const name of Object.keys(totals.conversions)) {
    keys.add(name.slice(0, name.lastIndexOf('__')));
  }

  return [...keys]
    .map((key) => ({
      key,
      label: label(key),
      visits: totals.sources[key] ?? 0,
      cv: conversion(key, 'cv'),
      contact: conversion(key, 'contact'),
    }))
    .filter((row) => row.visits || row.cv || row.contact)
    .sort(
      (a, b) =>
        b.visits - a.visits ||
        b.cv + b.contact - (a.cv + a.contact) ||
        a.label.localeCompare(b.label),
    );
};
