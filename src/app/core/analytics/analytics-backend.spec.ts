import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ANALYTICS_BACKEND, analyticsDay } from './analytics-backend';

describe('analyticsDay', () => {
  it('donne la date au fuseau de Paris', () => {
    // 23 h 30 UTC le 31 décembre : déjà le 1er janvier à Paris.
    expect(analyticsDay(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });
});

describe('ANALYTICS_BACKEND', () => {
  it('reste désactivé tant que la configuration Firebase est vide', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });

    expect(TestBed.inject(ANALYTICS_BACKEND).enabled).toBe(false);
  });
});
