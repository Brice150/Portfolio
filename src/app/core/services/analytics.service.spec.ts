import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  provideZonelessChangeDetection,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ANALYTICS_BACKEND,
  AnalyticsBackend,
} from '../analytics/analytics-backend';
import {
  AnalyticsService,
  LOCAL_HOSTS,
  OPT_OUT_KEY,
  deviceType,
  pageKey,
} from './analytics.service';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class BlankComponent {}

const backend = (enabled = true) => ({
  enabled,
  adminUid: 'uid-admin',
  record: vi.fn<AnalyticsBackend['record']>(() => Promise.resolve()),
  load: vi.fn(),
  currentUser: vi.fn(),
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
  deleteCurrentUser: vi.fn(),
});

const setup = (options: { enabled?: boolean; platform?: string } = {}) => {
  const fake = backend(options.enabled);

  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([{ path: '**', component: BlankComponent }]),
      { provide: ANALYTICS_BACKEND, useValue: fake },
      ...(options.platform
        ? [{ provide: PLATFORM_ID, useValue: options.platform }]
        : []),
    ],
  });

  return {
    fake,
    service: TestBed.inject(AnalyticsService),
    router: TestBed.inject(Router),
  };
};

const visit = (page: string, source = 'direct') => ({
  visit: true,
  page,
  source,
  landing: page,
  device: 'desktop',
  lang: expect.stringMatching(/^(fr|en)$/),
});

const hits = (fake: ReturnType<typeof backend>) =>
  fake.record.mock.calls.map(([, hit]) => hit);

let removedHosts: string[] = [];

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  // jsdom tourne sur localhost, exclu du suivi en temps normal.
  removedHosts = [...LOCAL_HOSTS];
  LOCAL_HOSTS.clear();
});

afterEach(() => {
  removedHosts.forEach((host) => LOCAL_HOSTS.add(host));
  Reflect.deleteProperty(navigator, 'webdriver');
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('AnalyticsService', () => {
  it('compte une visite avec son origine, puis les pages vues', async () => {
    const { fake, service, router } = setup();
    service.init();
    service.init();

    await router.navigateByUrl('/');
    await router.navigateByUrl('/projets/life-rise?utm_source=cv');
    await router.navigateByUrl('/projets/life-rise#galerie');
    await router.navigateByUrl('/admin');

    expect(hits(fake)).toEqual([
      visit('accueil'),
      { page: 'projets_life-rise', engaged: true },
    ]);
    expect(fake.record.mock.calls[0][0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('compte la page d’arrivée déjà affichée au démarrage', async () => {
    const { fake, service, router } = setup();

    await router.navigateByUrl('/parcours');
    service.init();
    await router.navigateByUrl('/parcours');

    expect(hits(fake)).toEqual([visit('parcours')]);
  });

  it('ne recompte pas la visite d’un onglet déjà ouvert', async () => {
    sessionStorage.setItem('portfolio-analytics-visit', '1');
    const { fake, service, router } = setup();
    service.init();

    await router.navigateByUrl('/contact');

    expect(hits(fake)).toEqual([{ page: 'contact', engaged: true }]);
  });

  it('compte la visite même sans sessionStorage', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqué');
    });
    const { fake, service, router } = setup();
    service.init();

    await router.navigateByUrl('/ia');
    await router.navigateByUrl('/contact');

    expect(hits(fake)).toEqual([
      visit('ia'),
      { page: 'contact', engaged: true },
    ]);
  });

  it('compte les clics sur les éléments marqués', () => {
    const { fake, service } = setup();
    service.init();
    document.body.innerHTML =
      '<a data-track="demo_life-rise"><span id="inside">Voir</span></a><button id="plain">x</button>';

    document.getElementById('inside')!.click();
    document.getElementById('plain')!.click();
    document.dispatchEvent(new Event('click'));

    expect(hits(fake)).toEqual([{ click: 'demo_life-rise', engaged: true }]);
  });

  it('compte un événement explicite', () => {
    const { fake, service } = setup();

    service.track('contact_sent');

    expect(hits(fake)).toEqual([
      { click: 'contact_sent', engaged: true, conversion: 'direct__contact' },
    ]);
  });

  it('rapporte une seule fois le CV à l’origine de la visite', async () => {
    const { fake, service, router } = setup();
    service.init();
    sessionStorage.setItem('portfolio-analytics-source', 'linkedin');
    sessionStorage.setItem('portfolio-analytics-visit', '1');

    await router.navigateByUrl('/');
    service.track('cv');
    service.track('cv');

    expect(hits(fake)).toEqual([
      { page: 'accueil', engaged: true },
      { click: 'cv', conversion: 'linkedin__cv' },
      { click: 'cv' },
    ]);
  });

  it('survit à un stockage qui refuse l’écriture', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('plein');
    });
    const { fake, service, router } = setup();
    service.init();

    await router.navigateByUrl('/ia');
    await router.navigateByUrl('/contact');

    expect(hits(fake)).toEqual([
      visit('ia'),
      { page: 'contact', engaged: true },
    ]);
  });

  it('ignore l’échec d’un envoi', async () => {
    const { fake, service } = setup();
    fake.record.mockRejectedValue(new Error('hors ligne'));

    expect(() => service.track('cv')).not.toThrow();
    await Promise.resolve();
  });

  it.each([
    ['sans configuration', () => setup({ enabled: false })],
    ['côté serveur', () => setup({ platform: 'server' })],
    [
      'pour un navigateur automatisé',
      () => {
        Object.defineProperty(navigator, 'webdriver', {
          value: true,
          configurable: true,
        });
        return setup();
      },
    ],
    [
      'pour le propriétaire',
      () => {
        localStorage.setItem(OPT_OUT_KEY, '1');
        return setup();
      },
    ],
    [
      'en local',
      () => {
        LOCAL_HOSTS.add(location.hostname);
        return setup();
      },
    ],
  ])('ne compte rien %s', async (_, make) => {
    const { fake, service, router } = make();
    service.init();

    await router.navigateByUrl('/');
    service.track('cv');

    expect(fake.record).not.toHaveBeenCalled();
  });

  it('mémorise le choix de ne pas être compté', () => {
    const { service } = setup();

    service.setOptOut(true);
    expect(service.isOptedOut()).toBe(true);

    service.setOptOut(false);
    expect(service.isOptedOut()).toBe(false);
  });

  it('survit à un stockage bloqué', () => {
    const { service } = setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqué');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqué');
    });

    expect(() => service.setOptOut(true)).not.toThrow();
    expect(service.isOptedOut()).toBe(false);
  });

  it('retire son écouteur de clics à la destruction', () => {
    const { fake, service } = setup();
    service.init();
    TestBed.resetTestingModule();
    document.body.innerHTML = '<a id="cv" data-track="cv">CV</a>';

    document.getElementById('cv')!.click();

    expect(fake.record).not.toHaveBeenCalled();
  });
});

describe('deviceType', () => {
  const view = (width: number, coarse: boolean) =>
    ({
      innerWidth: width,
      matchMedia: () => ({ matches: coarse }),
    }) as unknown as Window;

  it('classe l’appareil', () => {
    expect(deviceType(view(390, true))).toBe('mobile');
    expect(deviceType(view(1024, true))).toBe('tablet');
    expect(deviceType(view(1024, false))).toBe('desktop');
    expect(deviceType({ innerWidth: 1440 } as Window)).toBe('desktop');
  });
});

describe('pageKey', () => {
  it('dérive une clé de l’URL', () => {
    expect(pageKey('/')).toBe('accueil');
    expect(pageKey('/parcours?x=1')).toBe('parcours');
    expect(pageKey('/admin')).toBeNull();
    expect(pageKey('/***')).toBeNull();
  });
});
