import { describe, expect, it } from 'vitest';
import { AnalyticsDay } from '../core/analytics/analytics-backend';
import {
  aggregate,
  bounceRate,
  percentDelta,
  pointsDelta,
  sourceRows,
} from './admin-stats';

const days: AnalyticsDay[] = [
  {
    day: '2026-12-18',
    visits: 4,
    engaged: 3,
    pages: { accueil: 4 },
    sources: { linkedin: 3, direct: 1 },
    clicks: { cv: 2 },
    devices: { mobile: 1, desktop: 3 },
    conversions: { linkedin__cv: 2, direct__contact: 1, ancien__cv: 1 },
  },
  // Jour antérieur aux nouveaux compteurs.
  { day: '2026-12-01', visits: 6, pages: {}, sources: {}, clicks: {} },
];

describe('statistiques admin', () => {
  it('cumule les compteurs, anciens jours compris', () => {
    const totals = aggregate(days);

    expect(totals.visits).toBe(10);
    expect(totals.trackedVisits).toBe(4);
    expect(totals.engaged).toBe(3);
    expect(totals.devices).toEqual({ mobile: 1, desktop: 3 });
  });

  it('calcule le rebond sur les seules visites suivies', () => {
    expect(bounceRate(aggregate(days))).toBe(25);
    expect(bounceRate(aggregate([days[1]]))).toBeNull();
    expect(bounceRate(aggregate([{ ...days[0], engaged: 9 }]))).toBe(0);
  });

  it('exprime les évolutions', () => {
    expect(percentDelta(13, 10)).toEqual({ text: '+30 %', good: true });
    expect(percentDelta(5, 10)).toEqual({ text: '-50 %', good: false });
    expect(percentDelta(10, 10)).toEqual({ text: '0 %', good: true });
    expect(percentDelta(3, 0)).toEqual({ text: 'nouveau', good: true });
    expect(percentDelta(0, 0)).toBeNull();
    expect(pointsDelta(40, 50)).toEqual({ text: '-10 pts', good: true });
    expect(pointsDelta(60, 50)).toEqual({ text: '+10 pts', good: false });
    expect(pointsDelta(null, 50)).toBeNull();
  });

  it('rapporte les actions clés à chaque origine', () => {
    expect(sourceRows(aggregate(days), (key) => key.toUpperCase())).toEqual([
      { key: 'linkedin', label: 'LINKEDIN', visits: 3, cv: 2, contact: 0 },
      { key: 'direct', label: 'DIRECT', visits: 1, cv: 0, contact: 1 },
      { key: 'ancien', label: 'ANCIEN', visits: 0, cv: 1, contact: 0 },
    ]);
  });
});
