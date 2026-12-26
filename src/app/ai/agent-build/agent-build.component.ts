import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { AgentBuildMemory } from './agent-build.service';

type Builder = 'development' | 'review' | 'mergeRequest';

interface Position {
  x: number;
  y: number;
}

/** Qui construit quoi, et à partir de quand (ms). */
const PLAN: readonly { at: number; by: Builder; target: string }[] = [
  { at: 100, by: 'development', target: '.eyebrow' },
  { at: 500, by: 'review', target: '.lead' },
  { at: 1000, by: 'development', target: 'h1' },
  { at: 1400, by: 'mergeRequest', target: '.gain' },
  { at: 2100, by: 'mergeRequest', target: '.meta' },
];

const TRAVEL = 450;
const READY_AT = 3200;
const END_AT = 4800;
const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

/**
 * Des points nommés, un par agent, montent la première vue de la page hôte.
 * Le moindre geste du visiteur termine la construction d’un coup.
 */
@Component({
  selector: 'app-agent-build',
  templateUrl: './agent-build.component.html',
  styleUrl: './agent-build.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class AgentBuildComponent implements OnDestroy {
  private readonly languageService = inject(LanguageService);
  private readonly themeService = inject(ThemeService);
  private readonly memory = inject(AgentBuildMemory);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly document = inject(DOCUMENT);

  readonly t = this.languageService.t;

  private readonly positions = signal<Partial<Record<Builder, Position>>>({});
  readonly ready = signal(false);

  readonly cursors = computed(() =>
    Object.entries(this.positions()).map(([id, position]) => ({
      id: id as Builder,
      ...position,
    })),
  );

  private timers: ReturnType<typeof setTimeout>[] = [];

  private readonly skip = (): void => {
    this.finish();
    this.ready.set(false);
  };

  constructor() {
    afterNextRender(() => this.start());
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private start(): void {
    const reduced =
      this.themeService.motion() === 'reduced' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (this.memory.played || reduced) {
      this.finish();
      return;
    }

    this.memory.played = true;

    for (const name of SKIP_EVENTS) {
      this.document.addEventListener(name, this.skip, { passive: true });
    }

    for (const step of PLAN) {
      this.later(step.at, () => this.move(step.by, step.target, 'start'));
      this.later(step.at + TRAVEL, () => {
        this.target(step.target)?.classList.add('is-built');
        this.move(step.by, step.target, 'end');
      });
    }

    this.later(READY_AT, () => {
      this.positions.set({});
      this.ready.set(true);
    });
    this.later(END_AT, this.skip);
  }

  private finish(): void {
    this.stop();
    this.positions.set({});

    for (const step of PLAN) {
      this.target(step.target)?.classList.add('is-built');
    }
  }

  private stop(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];

    for (const name of SKIP_EVENTS) {
      this.document.removeEventListener(name, this.skip);
    }
  }

  private later(delay: number, action: () => void): void {
    this.timers.push(setTimeout(action, delay));
  }

  private target(selector: string): HTMLElement | null {
    const page = this.element.nativeElement.parentElement;

    return page?.querySelector(`app-page-hero ${selector}`) ?? null;
  }

  private move(by: Builder, selector: string, edge: 'start' | 'end'): void {
    const target = this.target(selector);
    const page = this.element.nativeElement.parentElement;

    if (!target || !page) return;

    const box = target.getBoundingClientRect();
    const origin = page.getBoundingClientRect();
    const x = (edge === 'start' ? box.left : box.right) - origin.left;

    this.positions.update((positions) => ({
      ...positions,
      // La marge à droite garde l’étiquette du nom à l’écran.
      [by]: {
        x: Math.max(0, Math.min(x, origin.width - 140)),
        y: box.top + box.height / 2 - origin.top,
      },
    }));
  }
}
