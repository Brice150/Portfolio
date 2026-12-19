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
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  ANALYTICS_BACKEND,
  AnalyticsDay,
  analyticsDay,
} from '../core/analytics/analytics-backend';
import { IconName } from '../core/interfaces/icon';
import { fromLocales } from '../core/i18n/localize';
import { AnalyticsService } from '../core/services/analytics.service';
import { SeoService } from '../core/services/seo.service';
import { IconComponent } from '../shared/components/icon/icon.component';
import { clickLabel, pageLabel, sourceLabel } from './admin-labels';

type AdminState =
  | 'checking'
  | 'disabled'
  | 'signed-out'
  | 'loading'
  | 'ready'
  | 'denied'
  | 'error';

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
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    IconComponent,
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminComponent implements OnInit {
  private readonly backend = inject(ANALYTICS_BACKEND);
  private readonly analyticsService = inject(AnalyticsService);
  private readonly seoService = inject(SeoService);
  private readonly formBuilder = inject(FormBuilder);

  readonly periods = PERIODS;

  readonly state = signal<AdminState>('checking');
  readonly uid = signal<string | null>(null);
  readonly period = signal<Period>(30);
  readonly days = signal<AnalyticsDay[]>([]);
  readonly signingIn = signal(false);
  readonly signInError = signal(false);
  readonly optedOut = signal(false);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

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
    if (this.form.invalid || this.signingIn()) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.signingIn.set(true);
    this.signInError.set(false);

    try {
      this.uid.set(await this.backend.signIn(email, password));
      this.form.reset();
      // Le propriétaire ne fausse pas ses propres statistiques.
      this.setOptOut(true);
      await this.load();
    } catch {
      this.signInError.set(true);
    } finally {
      this.signingIn.set(false);
    }
  }

  async signOut(): Promise<void> {
    await this.backend.signOut();
    this.uid.set(null);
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

  async load(): Promise<void> {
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
    } catch (error) {
      const code = (error as { code?: string } | null)?.code ?? '';
      this.state.set(code.includes('permission-denied') ? 'denied' : 'error');
    }
  }

  private async start(): Promise<void> {
    this.optedOut.set(this.analyticsService.isOptedOut());

    if (!this.backend.enabled) {
      this.state.set('disabled');
      return;
    }

    try {
      const uid = await this.backend.currentUser();
      this.uid.set(uid);

      if (uid) await this.load();
      else this.state.set('signed-out');
    } catch {
      this.state.set('error');
    }
  }
}
