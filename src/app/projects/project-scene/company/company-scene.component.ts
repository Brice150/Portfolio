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
 * Le site d’entreprise en trois gestes : la carte de visite se retourne, la
 * page de recrutement propose ses offres, puis un message part du contact.
 */
export const MESSAGE = 'Je souhaite faire estimer mon appartement.';
const TYPING = 30;

@Component({
  selector: 'app-company-scene',
  imports: [SceneWindowComponent],
  templateUrl: './company-scene.component.html',
  styleUrl: './company-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanySceneComponent implements MotionScript {
  readonly page = signal<'home' | 'jobs' | 'contact'>('home');
  readonly flipped = signal(false);
  readonly applied = signal(false);
  readonly typed = signal('');
  readonly sent = signal(false);

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.page.set('home');
    this.flipped.set(false);
    this.applied.set(false);
    this.typed.set('');
    this.sent.set(false);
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
    await step.wait(900);

    await this.window().click('[data-contact]', step);
    this.page.set('contact');
    this.window().hide();
    for (let length = 1; length <= MESSAGE.length; length++) {
      this.typed.set(MESSAGE.slice(0, length));
      await step.wait(TYPING);
    }

    await this.window().click('[data-send]', step);
    this.sent.set(true);
    this.window().hide();
    await step.wait(1200);
  }
}
