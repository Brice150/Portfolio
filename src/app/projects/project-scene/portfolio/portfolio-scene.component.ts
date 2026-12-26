import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  viewChild,
} from '@angular/core';
import {
  startMotion,
  type MotionScript,
  type MotionStep,
} from '../motion-player';
import { SceneWindowComponent } from '../scene-window/scene-window.component';

const COPY = {
  fr: {
    eyebrow: 'IA appliquée',
    title: 'Des agents IA, du ticket à la merge request',
    lead: 'Un agent développe, un deuxième relit, un troisième prépare la merge request.',
    cta: 'Voir les projets',
    ready: 'Page prête',
  },
  en: {
    eyebrow: 'Applied AI',
    title: 'AI agents, from ticket to merge request',
    lead: 'One agent develops, a second reviews, a third prepares the merge request.',
    cta: 'View projects',
    ready: 'Page ready',
  },
};

/** Ordre de construction de la page, et l’agent qui pose chaque bloc. */
export const BUILD = [
  { block: 'title', agent: 'Développement' },
  { block: 'lead', agent: 'Relecture' },
  { block: 'eyebrow', agent: 'Développement' },
  { block: 'cta', agent: 'Merge request' },
] as const;

export const ACCENTS = ['azure', 'violet', 'emerald', 'amber'] as const;

export type Block = (typeof BUILD)[number]['block'];

/**
 * La page est montée par les agents, puis le visiteur choisit sa couleur et sa
 * langue.
 */
@Component({
  selector: 'app-portfolio-scene',
  imports: [SceneWindowComponent],
  templateUrl: './portfolio-scene.component.html',
  styleUrl: './portfolio-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioSceneComponent implements MotionScript {
  readonly accents = ACCENTS;
  // Nombre de blocs posés.
  readonly built = signal(0);
  readonly accent = signal<(typeof ACCENTS)[number]>('azure');
  readonly lang = signal<keyof typeof COPY>('fr');

  readonly copy = computed(() => COPY[this.lang()]);
  readonly ready = computed(() => this.built() === BUILD.length);

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  isBuilt(block: Block): boolean {
    return BUILD.findIndex((item) => item.block === block) < this.built();
  }

  /** L’agent à l’œuvre sur ce bloc, le temps qu’il le pose. */
  agent(block: Block): string | null {
    const next = BUILD[this.built()];

    return next?.block === block ? next.agent : null;
  }

  reset(): void {
    this.built.set(0);
    this.accent.set('azure');
    this.lang.set('fr');
    this.window().hide();
  }

  async play(step: MotionStep): Promise<void> {
    if (step.instant) {
      this.built.set(BUILD.length);
      return;
    }

    for (let count = 1; count <= BUILD.length; count++) {
      await step.wait(700);
      this.built.set(count);
    }
    await step.wait(900);

    await this.window().click('[data-accent="violet"]', step);
    this.accent.set('violet');
    await step.wait(700);
    await this.window().click('[data-accent="emerald"]', step);
    this.accent.set('emerald');
    await step.wait(700);

    await this.window().click('[data-lang]', step);
    this.lang.set('en');
    this.window().hide();
    await step.wait(1200);
  }
}
