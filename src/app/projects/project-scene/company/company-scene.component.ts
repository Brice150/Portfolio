import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import {
  startMotion,
  type MotionScript,
  type MotionStep,
} from '../motion-player';
import { SceneWindowComponent } from '../scene-window/scene-window.component';

/**
 * Le site d’entreprise en deux gestes : la carte de visite se retourne, puis la
 * page de recrutement propose ses offres.
 */
@Component({
  selector: 'app-company-scene',
  imports: [SceneWindowComponent],
  templateUrl: './company-scene.component.html',
  styleUrl: './company-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanySceneComponent implements MotionScript {
  readonly page = signal<'home' | 'jobs'>('home');
  readonly flipped = signal(false);
  readonly applied = signal(false);

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.page.set('home');
    this.flipped.set(false);
    this.applied.set(false);
    this.window().hide();
  }

  async play(step: MotionStep): Promise<void> {
    // Sans animation : le verso de la carte, avec ses coordonnées.
    if (step.instant) {
      this.flipped.set(true);
      return;
    }

    await this.window().click('[data-card]', step);
    this.flipped.set(true);
    await step.wait(2200);

    await this.window().click('[data-jobs]', step);
    this.page.set('jobs');
    await step.wait(900);

    await this.window().click('[data-apply]', step);
    this.applied.set(true);
    this.window().hide();
    await step.wait(1200);
  }
}
