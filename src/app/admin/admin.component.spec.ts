import { ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, textOf } from '../../testing/mount';
import {
  ANALYTICS_BACKEND,
  AnalyticsBackend,
  AnalyticsDay,
  analyticsDay,
} from '../core/analytics/analytics-backend';
import { OPT_OUT_KEY } from '../core/services/analytics.service';
import { AdminComponent } from './admin.component';

const today = analyticsDay();

const sample: AnalyticsDay[] = [
  {
    day: today,
    visits: 4,
    pages: { accueil: 4, 'projets_life-rise': 2 },
    sources: { linkedin: 3, direct: 1 },
    clicks: { cv: 2, contact_sent: 1, 'demo_life-rise': 1, zero: 0 },
  },
  {
    day: analyticsDay(new Date(Date.now() - 86_400_000)),
    visits: 1,
    pages: { contact: 1 },
    sources: { direct: 1 },
    clicks: {},
  },
];

const backend = (overrides: Partial<AnalyticsBackend> = {}) => ({
  enabled: true,
  record: vi.fn(() => Promise.resolve()),
  load: vi.fn<AnalyticsBackend['load']>(() => Promise.resolve(sample)),
  currentUser: vi.fn<AnalyticsBackend['currentUser']>(() =>
    Promise.resolve('uid-admin'),
  ),
  signIn: vi.fn<AnalyticsBackend['signIn']>(() => Promise.resolve('uid-admin')),
  signOut: vi.fn(() => Promise.resolve()),
  ...overrides,
});

const open = async (
  fake: ReturnType<typeof backend>,
): Promise<ComponentFixture<AdminComponent>> => {
  const fixture = await mount(AdminComponent, {
    providers: [{ provide: ANALYTICS_BACKEND, useValue: fake }],
  });
  await settle(fixture);
  return fixture;
};

const settle = async (fixture: ComponentFixture<AdminComponent>) => {
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  fixture.detectChanges();
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('AdminComponent', () => {
  it('signale une configuration Firebase absente', async () => {
    const fixture = await open(backend({ enabled: false }));

    expect(fixture.componentInstance.state()).toBe('disabled');
    expect(textOf(fixture)).toContain('firebase.config.ts');
  });

  it('agrège les compteurs de la session restaurée', async () => {
    const fake = backend();
    const fixture = await open(fake);
    const admin = fixture.componentInstance;

    expect(admin.state()).toBe('ready');
    expect(fake.load).toHaveBeenCalledWith(
      analyticsDay(new Date(Date.now() - 29 * 86_400_000)),
      today,
    );
    expect(
      admin.sources().map((row) => [row.key, row.count, row.share]),
    ).toEqual([
      ['linkedin', 3, 60],
      ['direct', 2, 40],
    ]);
    expect(admin.clicks().map((row) => row.label)).toEqual([
      'Téléchargement du CV',
      'Message envoyé',
      'Site en ligne · Life Rise',
    ]);
    expect(admin.kpis().map((kpi) => kpi.value)).toEqual([5, 7, 4, 2, 1]);
    expect(admin.kpis()[1].hint).toBe('1.4 par visite');

    const bars = admin.bars();
    expect(bars).toHaveLength(30);
    expect(bars.at(-1)).toMatchObject({ day: today, visits: 4, height: 100 });
    expect(bars.at(-2)?.height).toBe(25);
    expect(textOf(fixture)).toContain('Projet · Life Rise');
  });

  it('recharge à chaque changement de période', async () => {
    const fake = backend();
    const fixture = await open(fake);

    await fixture.componentInstance.selectPeriod(30);
    expect(fake.load).toHaveBeenCalledTimes(1);

    const button = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('.chip'),
    ].find((chip) => chip.textContent?.includes('7')) as HTMLButtonElement;
    button.click();
    await settle(fixture);

    expect(fake.load).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.bars()).toHaveLength(7);
  });

  it('affiche des tableaux vides sans erreur', async () => {
    const fixture = await open(backend({ load: () => Promise.resolve([]) }));

    expect(fixture.componentInstance.kpis()[1].hint).toBe('');
    expect(textOf(fixture)).toContain('Rien sur la période');
  });

  it('connecte l’admin et l’exclut du suivi', async () => {
    const fake = backend({ currentUser: () => Promise.resolve(null) });
    const fixture = await open(fake);
    const admin = fixture.componentInstance;

    expect(admin.state()).toBe('signed-out');

    await admin.signIn();
    expect(fake.signIn).not.toHaveBeenCalled();

    admin.form.setValue({ email: 'admin@exemple.fr', password: 'secret' });
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    await settle(fixture);

    expect(fake.signIn).toHaveBeenCalledWith('admin@exemple.fr', 'secret');
    expect(admin.state()).toBe('ready');
    expect(admin.optedOut()).toBe(true);
    expect(localStorage.getItem(OPT_OUT_KEY)).toBe('1');
  });

  it('ignore un second envoi pendant la connexion', async () => {
    let resolve!: (uid: string) => void;
    const fake = backend({
      currentUser: () => Promise.resolve(null),
      signIn: vi.fn(() => new Promise<string>((done) => (resolve = done))),
    });
    const fixture = await open(fake);
    const admin = fixture.componentInstance;
    admin.form.setValue({ email: 'admin@exemple.fr', password: 'secret' });

    const first = admin.signIn();
    await admin.signIn();
    resolve('uid-admin');
    await first;

    expect(fake.signIn).toHaveBeenCalledTimes(1);
  });

  it('signale des identifiants refusés', async () => {
    const fixture = await open(
      backend({
        currentUser: () => Promise.resolve(null),
        signIn: () => Promise.reject(new Error('auth/invalid-credential')),
      }),
    );
    const admin = fixture.componentInstance;
    admin.form.setValue({ email: 'admin@exemple.fr', password: 'faux' });

    await admin.signIn();
    fixture.detectChanges();

    expect(admin.signInError()).toBe(true);
    expect(admin.signingIn()).toBe(false);
    expect(textOf(fixture)).toContain('Identifiants refusés');
  });

  it('donne l’UID à autoriser quand les règles refusent la lecture', async () => {
    const fixture = await open(
      backend({ load: () => Promise.reject({ code: 'permission-denied' }) }),
    );

    expect(fixture.componentInstance.state()).toBe('denied');
    expect(textOf(fixture)).toContain('uid-admin');
  });

  it('propose de réessayer après une erreur de chargement', async () => {
    const fake = backend();
    vi.mocked(fake.load).mockRejectedValueOnce(null);
    const fixture = await open(fake);

    expect(fixture.componentInstance.state()).toBe('error');

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.status .btn')!
      .click();
    await settle(fixture);

    expect(fixture.componentInstance.state()).toBe('ready');
  });

  it('signale une session impossible à restaurer', async () => {
    const fixture = await open(
      backend({ currentUser: () => Promise.reject(new Error('réseau')) }),
    );

    expect(fixture.componentInstance.state()).toBe('error');
  });

  it('déconnecte l’admin', async () => {
    const fake = backend();
    const fixture = await open(fake);

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.admin-head .btn')!
      .click();
    await settle(fixture);

    expect(fake.signOut).toHaveBeenCalled();
    expect(fixture.componentInstance.state()).toBe('signed-out');
    expect(fixture.componentInstance.days()).toEqual([]);
  });

  it('active ou coupe l’exclusion de l’appareil', async () => {
    const fixture = await open(backend());
    const checkbox = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLInputElement>('.optout input')!;

    checkbox.click();
    expect(fixture.componentInstance.optedOut()).toBe(true);

    checkbox.click();
    expect(fixture.componentInstance.optedOut()).toBe(false);
  });
});
