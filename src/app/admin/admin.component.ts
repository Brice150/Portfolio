import { ButtonComponent } from '@brice150/socle-ui/button';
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
import {
  clickLabel,
  deviceLabel,
  langLabel,
  pageLabel,
  sourceLabel,
} from './admin-labels';
import {
  Delta,
  Totals,
  aggregate,
  bounceRate,
  percentDelta,
  pointsDelta,
  sourceRows,
  sum,
} from './admin-stats';
import { sanitizeKey } from '../core/analytics/sources';
import { SITE_URL } from '../shared/data/profile';
import { CopyTextDirective } from '../shared/directives/copy-text.directive';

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
  value: string;
  icon: IconName;
  hint?: string;
  delta: Delta | null;
}

const LINK_PAGES = [
  { path: '/', label: 'Accueil' },
  { path: '/projets', label: 'Projets' },
  { path: '/parcours', label: 'Parcours' },
  { path: '/contact', label: 'Contact' },
];

/** Origines courantes à poser dans un lien. */
const LINK_PRESETS = ['cv', 'linkedin', 'malt', 'github', 'email', 'qr'];

export interface DayBar {
  day: string;
  label: string;
  visits: number;
  height: number;
}

const DAY_MS = 86_400_000;

const errorCode = (error: unknown): string =>
  (error as { code?: string } | null)?.code ?? '';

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
  imports: [
    ButtonComponent,
    DecimalPipe,
    RouterLink,
    IconComponent,
    CopyTextDirective,
  ],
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
  readonly loadError = signal('');
  readonly optedOut = signal(false);

  /** Tant que l'accès n'est pas établi, seul l'écran de connexion s'affiche. */
  readonly onLoginScreen = computed(() =>
    ['checking', 'disabled', 'signed-out'].includes(this.state()),
  );

  /** Premier jour de la période affichée ; avant, la période de comparaison. */
  private readonly periodStart = computed(() =>
    analyticsDay(new Date(Date.now() - (this.period() - 1) * DAY_MS)),
  );

  private readonly totals = computed(() =>
    aggregate(this.days().filter((day) => day.day >= this.periodStart())),
  );

  private readonly previousTotals = computed(() =>
    aggregate(this.days().filter((day) => day.day < this.periodStart())),
  );

  readonly sources = computed(() => sourceRows(this.totals(), sourceLabel));

  readonly tables = computed<{ title: string; icon: IconName; rows: Row[] }[]>(
    () => {
      const totals = this.totals();

      return [
        {
          title: 'Pages d’arrivée',
          icon: 'pin',
          rows: toRows(totals.landings, pageLabel),
        },
        {
          title: 'Pages vues',
          icon: 'layers',
          rows: toRows(totals.pages, pageLabel),
        },
        {
          title: 'Clics',
          icon: 'target',
          rows: toRows(totals.clicks, clickLabel),
        },
        {
          title: 'Appareils',
          icon: 'smartphone',
          rows: toRows(totals.devices, deviceLabel),
        },
        {
          title: 'Langues',
          icon: 'globe',
          rows: toRows(totals.langs, langLabel),
        },
      ];
    },
  );

  readonly kpis = computed<Kpi[]>(() => {
    const now = this.totals();
    const before = this.previousTotals();
    const pageViews = sum(now.pages);
    const bounce = bounceRate(now);
    const count = (totals: Totals, key: string) => totals.clicks[key] ?? 0;

    return [
      {
        label: 'Visites',
        value: `${now.visits}`,
        icon: 'user',
        delta: percentDelta(now.visits, before.visits),
      },
      {
        label: 'Pages vues',
        value: `${pageViews}`,
        icon: 'layers',
        hint: now.visits
          ? `${(pageViews / now.visits).toFixed(1)} par visite`
          : '',
        delta: percentDelta(pageViews, sum(before.pages)),
      },
      {
        label: 'Rebond',
        value: bounce === null ? '–' : `${bounce} %`,
        icon: 'arrow-left',
        hint: 'Une seule page, sans clic',
        delta: pointsDelta(bounce, bounceRate(before)),
      },
      {
        label: 'Clics suivis',
        value: `${sum(now.clicks)}`,
        icon: 'target',
        delta: percentDelta(sum(now.clicks), sum(before.clicks)),
      },
      {
        label: 'CV téléchargés',
        value: `${count(now, 'cv')}`,
        icon: 'download',
        delta: percentDelta(count(now, 'cv'), count(before, 'cv')),
      },
      {
        label: 'Messages envoyés',
        value: `${count(now, 'contact_sent')}`,
        icon: 'mail',
        delta: percentDelta(
          count(now, 'contact_sent'),
          count(before, 'contact_sent'),
        ),
      },
    ];
  });

  readonly linkPages = LINK_PAGES;
  readonly linkPresets = LINK_PRESETS;
  readonly linkSource = signal('cv');
  readonly linkPage = signal(LINK_PAGES[0].path);

  /** Lien suivi : ses visites apparaissent sous cette origine. */
  readonly trackedLink = computed(() => {
    const source = sanitizeKey(this.linkSource(), 30);
    return source ? `${SITE_URL}${this.linkPage()}?utm_source=${source}` : '';
  });

  readonly trackedLabel = computed(() =>
    sourceLabel(sanitizeKey(this.linkSource(), 30)),
  );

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
      await this.admit(await this.backend.signInWithGoogle(), true);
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
      // Deux périodes : l'affichée et la précédente, pour comparer.
      const days = await this.backend.load(
        analyticsDay(new Date(now - (2 * period - 1) * DAY_MS)),
        analyticsDay(new Date(now)),
      );
      this.days.set(days);
      this.state.set('ready');
      // Le propriétaire ne fausse pas ses propres statistiques.
      if (options.fromSignIn) this.setOptOut(true);
    } catch (error) {
      // Compte admin refusé : les règles déployées ne sont pas à jour.
      this.loadError.set(
        errorCode(error).includes('permission-denied')
          ? 'Firestore refuse la lecture : les règles déployées ne reconnaissent pas ce compte.'
          : 'Impossible de charger les statistiques.',
      );
      this.state.set('error');
    }
  }

  /** Seul le compte admin entre ; tout autre compte est supprimé aussitôt. */
  private async admit(user: AdminUser, fromSignIn = false): Promise<void> {
    if (user.uid !== this.backend.adminUid) {
      await this.reject(user);
      return;
    }

    this.user.set(user);
    await this.load({ fromSignIn });
  }

  /**
   * Firebase crée le compte dès la connexion Google : on le supprime pour ne
   * pas garder d'utilisateurs inconnus. À défaut, on se contente de déconnecter.
   */
  private async reject(user: AdminUser): Promise<void> {
    try {
      await this.backend.deleteCurrentUser();
    } catch {
      await this.backend.signOut();
    }

    this.user.set(null);
    this.signInError.set(
      `Le compte ${user.email ?? 'utilisé'} n’a pas accès à cet espace.`,
    );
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

      if (user) await this.admit(user);
      else this.state.set('signed-out');
    } catch {
      this.loadError.set('Impossible de vérifier la session.');
      this.state.set('error');
    }
  }
}
