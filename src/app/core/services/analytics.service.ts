import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import {
  ANALYTICS_BACKEND,
  AnalyticsHit,
  analyticsDay,
} from '../analytics/analytics-backend';
import { resolveSource, sanitizeKey } from '../analytics/sources';
import { LanguageService } from './language.service';

/** Posé par la page admin : les visites du propriétaire ne sont pas comptées. */
export const OPT_OUT_KEY = 'portfolio-analytics-optout';
const SESSION_PREFIX = 'portfolio-analytics-';

/** Actions clés rapportées à l'origine de la visite, une fois par visite. */
const CONVERSIONS: Record<string, string> = {
  cv: 'cv',
  contact_sent: 'contact',
};

/** Développement local : rien n'est compté. */
export const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Mesure d'audience anonyme : des compteurs par jour (visites, origine, pages
 * vues, clics), sans cookie, sans identifiant ni adresse IP. Un clic est
 * compté sur tout élément portant `data-track="clé"`.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly backend = inject(ANALYTICS_BACKEND);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private started = false;
  private lastPage: string | null = null;
  private readonly memory = new Map<string, string>();
  private storageBlocked = false;

  init(): void {
    if (this.started || !this.active()) return;
    this.started = true;

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => this.onNavigation(event.urlAfterRedirects));

    // Chargé après le premier affichage : la page d'arrivée est déjà résolue.
    if (this.router.navigated) this.onNavigation(this.router.url);

    const onClick = (event: Event) => this.onClick(event);
    this.document.addEventListener('click', onClick, true);
    this.destroyRef.onDestroy(() =>
      this.document.removeEventListener('click', onClick, true),
    );
  }

  /** Événement qui n'est pas un clic, comme l'envoi réussi du formulaire. */
  track(key: string): void {
    if (this.active()) this.recordClick(key);
  }

  setOptOut(optOut: boolean): void {
    try {
      const storage = this.document.defaultView?.localStorage;
      if (optOut) storage?.setItem(OPT_OUT_KEY, '1');
      else storage?.removeItem(OPT_OUT_KEY);
    } catch {
      // Stockage bloqué : le réglage ne survivra pas à la page.
    }
  }

  isOptedOut(): boolean {
    try {
      return (
        this.document.defaultView?.localStorage.getItem(OPT_OUT_KEY) === '1'
      );
    } catch {
      return false;
    }
  }

  private active(): boolean {
    const view = this.document.defaultView;

    return (
      this.isBrowser &&
      this.backend.enabled &&
      !!view &&
      !view.navigator.webdriver &&
      !LOCAL_HOSTS.has(view.location.hostname) &&
      !this.isOptedOut()
    );
  }

  private onNavigation(url: string): void {
    const page = pageKey(url);

    if (!page || page === this.lastPage) return;
    this.lastPage = page;

    if (this.once('visit')) {
      const view = this.document.defaultView!;
      const source = resolveSource(
        view.location.search,
        this.document.referrer,
        view.location.hostname,
      );
      this.write('source', source);
      this.send({
        visit: true,
        page,
        source,
        landing: page,
        device: deviceType(view),
        lang: this.languageService.lang(),
      });
      return;
    }

    this.send({ page, ...this.engagement() });
  }

  private onClick(event: Event): void {
    const target = event.target as Element | null;
    const tracked = target?.closest?.('[data-track]');

    this.recordClick(tracked?.getAttribute('data-track') ?? '');
  }

  private recordClick(raw: string): void {
    const click = sanitizeKey(raw);
    if (!click) return;

    const action = CONVERSIONS[click];
    const conversion =
      action && this.once(`conversion-${action}`)
        ? `${this.read('source') ?? 'direct'}__${action}`
        : undefined;

    this.send({
      click,
      ...this.engagement(),
      ...(conversion ? { conversion } : {}),
    });
  }

  /** Deuxième page ou premier clic : la visite n'est plus un simple passage. */
  private engagement(): { engaged?: true } {
    return this.once('engaged') ? { engaged: true } : {};
  }

  /** Vrai la première fois par onglet : `sessionStorage` disparaît avec lui. */
  private once(flag: string): boolean {
    if (this.read(flag)) return false;
    this.write(flag, '1');
    return true;
  }

  private read(key: string): string | null {
    if (!this.storageBlocked) {
      try {
        return this.document.defaultView!.sessionStorage.getItem(
          SESSION_PREFIX + key,
        );
      } catch {
        // Stockage bloqué : la session vit le temps de la page.
        this.storageBlocked = true;
      }
    }

    return this.memory.get(key) ?? null;
  }

  private write(key: string, value: string): void {
    if (!this.storageBlocked) {
      try {
        this.document.defaultView!.sessionStorage.setItem(
          SESSION_PREFIX + key,
          value,
        );
        return;
      } catch {
        this.storageBlocked = true;
      }
    }

    this.memory.set(key, value);
  }

  private send(hit: AnalyticsHit): void {
    // Un compteur perdu ne doit jamais gêner la navigation.
    this.backend.record(analyticsDay(), hit).catch(() => undefined);
  }
}

/** `/projets/life-rise?x=1` → `projets_life-rise`. L'admin n'est pas comptée. */
export const pageKey = (url: string): string | null => {
  const segments = url
    .split(/[?#]/)[0]
    .split('/')
    .filter((segment) => segment.length);

  if (!segments.length) return 'accueil';
  if (segments[0] === 'admin') return null;

  return sanitizeKey(segments.join('_'), 60) || null;
};

/** Classe d'appareil d'après la largeur d'écran et le type de pointeur. */
export const deviceType = (view: Window): string => {
  const width = view.innerWidth;
  const coarse = view.matchMedia?.('(pointer: coarse)').matches ?? false;

  if (width < 768) return 'mobile';
  if (coarse && width < 1280) return 'tablet';
  return 'desktop';
};
