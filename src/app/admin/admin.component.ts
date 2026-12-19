import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ANALYTICS_BACKEND,
  AdminUser,
  AnalyticsDay,
  analyticsDay,
} from '../core/analytics/analytics-backend';
import { RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
import { IconName } from '../core/interfaces/icon';
import { fromLocales } from '../core/i18n/localize';
import { AnalyticsService } from '../core/services/analytics.service';
import { SeoService } from '../core/services/seo.service';
import { IconComponent } from '../shared/components/icon/icon.component';
import { clickLabel, pageLabel, sourceLabel } from './admin-labels';

type AdminState =
  'checking' | 'disabled' | 'signed-out' | 'loading' | 'ready' | 'error';

export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

export interface Row {
  key: string;
  label: string;
  count: number;
  /** Part du total, en pourcentage : largeur de la barre. */
  share: number;
}

export interface Kpi {
  label: string;
  value: number;
  icon: IconName;
  hint?: string;
}

export interface DayBar {
  day: string;
  label: string;
  visits: number;
  height: number;
}

const DAY_MS = 86_400_000;

const errorCode = (error: unknown): string =>
  (error as { code?: string } | null)?.code ?? '';

const sumInto = (
  target: Record<string, number>,
  source: Record<string, number>,
) => {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] ?? 0) + value;
  }
};

const toRows = (
  totals: Record<string, number>,
  label: (key: string) => string,
): Row[] => {
  const entries = Object.entries(totals).filter(([, count]) => count > 0);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  return entries
    .map(([key, count]) => ({
      key,
      label: label(key),
      count,
      share: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
};

/**
 * Tableau de bord privé : d'où viennent les visiteurs et sur quoi ils
 * cliquent. Prérendu comme le reste du site, il ne charge Firebase qu'une
 * fois dans le navigateur.
 */
@Component({
  selector: 'app-admin',
  imports: [DecimalPipe, RouterLink, IconComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminComponent implements OnInit {
  private readonly backend = inject(ANALYTICS_BACKEND);
  private readonly analyticsService = inject(AnalyticsService);
  private readonly seoService = inject(SeoService);

  readonly periods = PERIODS;
  readonly imagePath = environment.imagePath;

  readonly state = signal<AdminState>('checking');
  readonly user = signal<AdminUser | null>(null);
  readonly period = signal<Period>(30);
  readonly days = signal<AnalyticsDay[]>([]);
  readonly signingIn = signal(false);
  /** Message affiché sur l'écran de connexion après un échec. */
  readonly signInError = signal<string | null>(null);
  readonly optedOut = signal(false);

  /** Tant que l'accès n'est pas établi, seul l'écran de connexion s'affiche. */
  readonly onLoginScreen = computed(() =>
    ['checking', 'disabled', 'signed-out'].includes(this.state()),
  );

  private readonly totals = computed(() => {
    const pages: Record<string, number> = {};
    const sources: Record<string, number> = {};
    const clicks: Record<string, number> = {};
    let visits = 0;

    for (const day of this.days()) {
      visits += day.visits;
      sumInto(pages, day.pages);
      sumInto(sources, day.sources);
      sumInto(clicks, day.clicks);
    }

    return { visits, pages, sources, clicks };
  });

  readonly sources = computed(() => toRows(this.totals().sources, sourceLabel));
  readonly pages = computed(() => toRows(this.totals().pages, pageLabel));
  readonly clicks = computed(() => toRows(this.totals().clicks, clickLabel));

  readonly tables = computed<{ title: string; icon: IconName; rows: Row[] }[]>(
    () => [
      { title: 'Origines', icon: 'globe', rows: this.sources() },
      { title: 'Pages vues', icon: 'layers', rows: this.pages() },
      { title: 'Clics', icon: 'target', rows: this.clicks() },
    ],
  );

  readonly kpis = computed<Kpi[]>(() => {
    const { visits, pages, clicks } = this.totals();
    const pageViews = Object.values(pages).reduce((a, b) => a + b, 0);
    const clickCount = Object.values(clicks).reduce((a, b) => a + b, 0);

    return [
      { label: 'Visites', value: visits, icon: 'user' },
      {
        label: 'Pages vues',
        value: pageViews,
        icon: 'layers',
        hint: visits ? `${(pageViews / visits).toFixed(1)} par visite` : '',
      },
      { label: 'Clics suivis', value: clickCount, icon: 'target' },
      { label: 'CV téléchargés', value: clicks['cv'] ?? 0, icon: 'download' },
      {
        label: 'Messages envoyés',
        value: clicks['contact_sent'] ?? 0,
        icon: 'mail',
      },
    ];
  });

  /** Une barre par jour de la période, jours sans visite compris. */
  readonly bars = computed<DayBar[]>(() => {
    const byDay = new Map(this.days().map((day) => [day.day, day.visits]));
    const period = this.period();
    const now = Date.now();
    const days = Array.from({ length: period }, (_, index) =>
      analyticsDay(new Date(now - (period - 1 - index) * DAY_MS)),
    );
    const max = Math.max(1, ...days.map((day) => byDay.get(day) ?? 0));

    return days.map((day) => {
      const visits = byDay.get(day) ?? 0;

      return {
        day,
        label: `${day.slice(8, 10)}/${day.slice(5, 7)}`,
        visits,
        height: Math.round((visits / max) * 100),
      };
    });
  });

  constructor() {
    afterNextRender(() => void this.start());
  }

  ngOnInit(): void {
    this.seoService.setPage({
      title: fromLocales(() => 'Admin | Brice Lecomte'),
      description: fromLocales(() => 'Statistiques de visite du portfolio.'),
      path: '/admin',
      noindex: true,
    });
  }

  async signIn(): Promise<void> {
    if (this.signingIn()) return;

    this.signingIn.set(true);
    this.signInError.set(null);

    try {
      this.user.set(await this.backend.signInWithGoogle());
      await this.load({ fromSignIn: true });
    } catch (error) {
      // Fenêtre fermée par l'utilisateur : rien à signaler.
      if (!errorCode(error).includes('popup-closed')) {
        this.signInError.set('La connexion avec Google a échoué.');
      }
    } finally {
      this.signingIn.set(false);
    }
  }

  async signOut(): Promise<void> {
    await this.backend.signOut();
    this.user.set(null);
    this.days.set([]);
    this.state.set('signed-out');
  }

  async selectPeriod(period: Period): Promise<void> {
    if (period === this.period()) return;
    this.period.set(period);
    await this.load();
  }

  setOptOut(optOut: boolean): void {
    this.analyticsService.setOptOut(optOut);
    this.optedOut.set(this.analyticsService.isOptedOut());
  }

  async load(options: { fromSignIn?: boolean } = {}): Promise<void> {
    this.state.set('loading');
    const period = this.period();
    const now = Date.now();

    try {
      const days = await this.backend.load(
        analyticsDay(new Date(now - (period - 1) * DAY_MS)),
        analyticsDay(new Date(now)),
      );
      this.days.set(days);
      this.state.set('ready');
      // Le propriétaire ne fausse pas ses propres statistiques.
      if (options.fromSignIn) this.setOptOut(true);
    } catch (error) {
      if (errorCode(error).includes('permission-denied')) {
        await this.refuse();
      } else {
        this.state.set('error');
      }
    }
  }

  /** Les règles Firestore refusent ce compte : retour à l'écran de connexion. */
  private async refuse(): Promise<void> {
    const email = this.user()?.email ?? 'utilisé';
    await this.backend.signOut();
    this.user.set(null);
    this.signInError.set(`Le compte ${email} n’a pas accès à cet espace.`);
    this.state.set('signed-out');
  }

  private async start(): Promise<void> {
    this.optedOut.set(this.analyticsService.isOptedOut());

    if (!this.backend.enabled) {
      this.state.set('disabled');
      return;
    }

    try {
      const user = await this.backend.currentUser();
      this.user.set(user);

      if (user) await this.load();
      else this.state.set('signed-out');
    } catch {
      this.state.set('error');
    }
  }
}
