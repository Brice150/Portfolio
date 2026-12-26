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

const admin = { uid: 'uid-admin', email: 'admin@exemple.fr' };

const sample: AnalyticsDay[] = [
  {
    day: today,
    visits: 4,
    engaged: 3,
    pages: { accueil: 4, 'projets_life-rise': 2 },
    sources: { linkedin: 3, direct: 1 },
    clicks: { cv: 2, contact_sent: 1, 'demo_life-rise': 1, zero: 0 },
    landings: { accueil: 3, 'projets_life-rise': 1 },
    devices: { mobile: 1, desktop: 3 },
    langs: { fr: 3, en: 1 },
    conversions: { linkedin__cv: 2, direct__contact: 1 },
  },
  {
    day: analyticsDay(new Date(Date.now() - 86_400_000)),
    visits: 1,
    pages: { contact: 1 },
    sources: { direct: 1 },
    clicks: {},
  },
  // Période précédente : sert seulement à la comparaison.
  {
    day: analyticsDay(new Date(Date.now() - 40 * 86_400_000)),
    visits: 2,
    pages: { accueil: 2 },
    sources: { direct: 2 },
    clicks: { cv: 2 },
  },
];

const backend = (overrides: Partial<AnalyticsBackend> = {}) => ({
  enabled: true,
  adminUid: 'uid-admin',
  record: vi.fn(() => Promise.resolve()),
  load: vi.fn<AnalyticsBackend['load']>(() => Promise.resolve(sample)),
  currentUser: vi.fn<AnalyticsBackend['currentUser']>(() =>
    Promise.resolve(admin),
  ),
  signInWithGoogle: vi.fn<AnalyticsBackend['signInWithGoogle']>(() =>
    Promise.resolve(admin),
  ),
  signOut: vi.fn(() => Promise.resolve()),
  deleteCurrentUser: vi.fn(() => Promise.resolve()),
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
      analyticsDay(new Date(Date.now() - 59 * 86_400_000)),
      today,
    );
    expect(admin.sources()).toEqual([
      { key: 'linkedin', label: 'LinkedIn', visits: 3, cv: 2, contact: 0 },
      { key: 'direct', label: 'Accès direct', visits: 2, cv: 0, contact: 1 },
    ]);

    const tables = Object.fromEntries(
      admin
        .tables()
        .map((table) => [table.title, table.rows.map((row) => row.label)]),
    );
    expect(tables['Clics']).toEqual([
      'Téléchargement du CV',
      'Message envoyé',
      'Site en ligne · Life Rise',
    ]);
    expect(tables['Pages d’arrivée']).toEqual([
      'Accueil',
      'Projet · Life Rise',
    ]);
    expect(tables['Appareils']).toEqual(['Ordinateur', 'Mobile']);
    expect(tables['Langues']).toEqual(['Français', 'Anglais']);

    expect(
      admin.kpis().map((kpi) => [kpi.value, kpi.delta?.text ?? null]),
    ).toEqual([
      ['5', '+150 %'],
      ['7', '+250 %'],
      ['25 %', null],
      ['4', '+100 %'],
      ['2', '0 %'],
      ['1', 'nouveau'],
    ]);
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

  it('compose un lien suivi à copier', async () => {
    const fixture = await open(backend());
    const host = fixture.nativeElement as HTMLElement;
    const admin = fixture.componentInstance;

    expect(admin.trackedLink()).toBe(
      'https://portfolio-brice.web.app/?utm_source=cv',
    );

    const input = host.querySelector<HTMLInputElement>('.link-form input')!;
    input.value = 'Salon Tech 2027';
    input.dispatchEvent(new Event('input'));
    const select = host.querySelector<HTMLSelectElement>('.link-form select')!;
    select.value = '/projets';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(admin.trackedLink()).toBe(
      'https://portfolio-brice.web.app/projets?utm_source=salon-tech-2027',
    );
    expect(textOf(fixture)).toContain('Apparaîtra sous « salon-tech-2027 »');

    [...host.querySelectorAll<HTMLButtonElement>('.presets .chip')]
      .find((chip) => chip.textContent?.trim() === 'linkedin')!
      .click();
    fixture.detectChanges();
    expect(textOf(fixture)).toContain('Apparaîtra sous « LinkedIn »');

    admin.linkSource.set('***');
    fixture.detectChanges();
    expect(admin.trackedLink()).toBe('');
    expect(host.querySelector('.link-result')).toBeNull();
  });

  it('affiche des tableaux vides sans erreur', async () => {
    const fixture = await open(backend({ load: () => Promise.resolve([]) }));

    expect(fixture.componentInstance.kpis()[1].hint).toBe('');
    expect(fixture.componentInstance.kpis()[2].value).toBe('–');
    expect(textOf(fixture)).toContain('Rien sur la période');
  });

  it('n’affiche que l’écran de connexion sans session', async () => {
    const fixture = await open(
      backend({ currentUser: () => Promise.resolve(null) }),
    );

    expect(fixture.componentInstance.onLoginScreen()).toBe(true);
    expect(textOf(fixture)).toContain('Se connecter avec Google');
    expect(textOf(fixture)).not.toContain('Visites');
  });

  it('connecte l’admin avec Google et l’exclut du suivi', async () => {
    const fake = backend({ currentUser: () => Promise.resolve(null) });
    const fixture = await open(fake);
    const page = fixture.componentInstance;

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.google')!
      .click();
    await settle(fixture);

    expect(fake.signInWithGoogle).toHaveBeenCalledTimes(1);
    expect(page.state()).toBe('ready');
    expect(page.optedOut()).toBe(true);
    expect(localStorage.getItem(OPT_OUT_KEY)).toBe('1');
  });

  it('ignore un second clic pendant la connexion', async () => {
    let resolve!: (user: typeof admin) => void;
    const fake = backend({
      currentUser: () => Promise.resolve(null),
      signInWithGoogle: vi.fn(
        () => new Promise<typeof admin>((done) => (resolve = done)),
      ),
    });
    const fixture = await open(fake);
    const page = fixture.componentInstance;

    const first = page.signIn();
    await page.signIn();
    resolve(admin);
    await first;

    expect(fake.signInWithGoogle).toHaveBeenCalledTimes(1);
  });

  it('reste silencieux si la fenêtre Google est fermée', async () => {
    const fixture = await open(
      backend({
        currentUser: () => Promise.resolve(null),
        signInWithGoogle: () =>
          Promise.reject({ code: 'auth/popup-closed-by-user' }),
      }),
    );

    await fixture.componentInstance.signIn();

    expect(fixture.componentInstance.signInError()).toBeNull();
    expect(fixture.componentInstance.signingIn()).toBe(false);
  });

  it('signale un échec de connexion', async () => {
    const fixture = await open(
      backend({
        currentUser: () => Promise.resolve(null),
        signInWithGoogle: () => Promise.reject(new Error('réseau')),
      }),
    );

    await fixture.componentInstance.signIn();
    fixture.detectChanges();

    expect(textOf(fixture)).toContain('La connexion avec Google a échoué');
  });

  it('supprime aussitôt un compte qui n’est pas l’admin', async () => {
    const fake = backend({
      currentUser: () => Promise.resolve(null),
      signInWithGoogle: () =>
        Promise.resolve({ uid: 'autre', email: 'intrus@exemple.fr' }),
    });
    const fixture = await open(fake);

    await fixture.componentInstance.signIn();
    fixture.detectChanges();

    expect(fake.deleteCurrentUser).toHaveBeenCalled();
    expect(fake.load).not.toHaveBeenCalled();
    expect(fixture.componentInstance.state()).toBe('signed-out');
    expect(fixture.componentInstance.optedOut()).toBe(false);
    expect(textOf(fixture)).toContain(
      'Le compte intrus@exemple.fr n’a pas accès',
    );
  });

  it('déconnecte un intrus dont le compte ne peut être supprimé', async () => {
    const fake = backend({
      currentUser: () => Promise.resolve({ uid: 'x', email: null }),
      deleteCurrentUser: vi.fn(() => Promise.reject(new Error('réseau'))),
    });
    const fixture = await open(fake);

    expect(fake.signOut).toHaveBeenCalled();
    expect(textOf(fixture)).toContain('Le compte utilisé n’a pas accès');
  });

  it('signale des règles Firestore qui refusent l’admin', async () => {
    const fixture = await open(
      backend({ load: () => Promise.reject({ code: 'permission-denied' }) }),
    );

    expect(fixture.componentInstance.state()).toBe('error');
    expect(textOf(fixture)).toContain('les règles déployées');
  });

  it('propose de réessayer après une erreur de chargement', async () => {
    const fake = backend();
    vi.mocked(fake.load).mockRejectedValueOnce(null);
    const fixture = await open(fake);

    expect(fixture.componentInstance.state()).toBe('error');

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.status .ui-btn')!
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
      .querySelector<HTMLButtonElement>('.admin-actions button')!
      .click();
    await settle(fixture);

    expect(fake.signOut).toHaveBeenCalled();
    expect(fixture.componentInstance.state()).toBe('signed-out');
    expect(fixture.componentInstance.days()).toEqual([]);
  });

  it('active ou coupe l’exclusion de l’appareil', async () => {
    const fixture = await open(backend());
    const toggle = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLButtonElement>('[role="switch"]')!;

    toggle.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.optedOut()).toBe(true);
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(toggle.textContent).toContain('ne sont pas comptées');

    toggle.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.optedOut()).toBe(false);
    expect(toggle.textContent).toContain('faussent');
  });
});
