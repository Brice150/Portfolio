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

// Tranches et montants repris du barème du simulateur.
const REVENUES = [
  { habitants: 1, label: 'Indiquez votre revenu fiscal' },
  { habitants: 2, label: 'Entre 24 876 € et 31 889 €' },
];
export const GLOBAL_ESTIMATE = '60 %';
export const WORK = 'Installation d’une PAC air/eau';
export const WORK_ESTIMATE = '4 000 €';

/**
 * Le simulateur d’aides en deux réponses : le foyer et ses revenus, puis le
 * montant d’une rénovation globale, et celui d’un seul geste.
 */
@Component({
  selector: 'app-simulator-scene',
  imports: [SceneWindowComponent],
  templateUrl: './simulator-scene.component.html',
  styleUrl: './simulator-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimulatorSceneComponent implements MotionScript {
  readonly habitants = signal(1);
  readonly revenue = signal(false);
  readonly mode = signal<'global' | 'single'>('global');
  readonly work = signal(false);

  readonly revenueLabel = computed(
    () => REVENUES[this.revenue() ? 1 : 0].label,
  );
  readonly workLabel = computed(() =>
    this.work() ? WORK : 'Choisissez les travaux',
  );
  readonly estimate = computed(() => {
    if (!this.revenue()) return '';
    if (this.mode() === 'global') return GLOBAL_ESTIMATE;

    return this.work() ? WORK_ESTIMATE : '';
  });

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.habitants.set(1);
    this.revenue.set(false);
    this.mode.set('global');
    this.work.set(false);
    this.window().hide();
  }

  async play(step: MotionStep): Promise<void> {
    // Sans animation : l'estimation d'une rénovation globale.
    if (step.instant) {
      this.habitants.set(2);
      this.revenue.set(true);
      return;
    }

    await this.window().click('[data-plus]', step);
    this.habitants.set(2);
    await step.wait(400);

    await this.window().click('[data-revenue]', step);
    this.revenue.set(true);
    await step.wait(1800);

    await this.window().click('[data-single]', step);
    this.mode.set('single');
    await step.wait(400);

    await this.window().click('[data-work]', step);
    this.work.set(true);
    this.window().hide();
    await step.wait(1200);
  }
}
