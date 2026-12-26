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

export const MESSAGE = 'Salut ! Un café samedi ?';
export const REPLY = 'Avec plaisir 🙂';
const TYPING = 45;

export type PickMePhase = 'card' | 'liked' | 'match' | 'chat';

/**
 * Le parcours de Pick Me : un like, le match, puis le premier message et sa
 * réponse.
 */
@Component({
  selector: 'app-pickme-scene',
  imports: [SceneWindowComponent],
  templateUrl: './pickme-scene.component.html',
  styleUrl: './pickme-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PickmeSceneComponent implements MotionScript {
  readonly phase = signal<PickMePhase>('card');
  readonly typed = signal('');
  readonly sent = signal(false);
  readonly answered = signal(false);

  readonly reply = REPLY;

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.phase.set('card');
    this.typed.set('');
    this.sent.set(false);
    this.answered.set(false);
    this.window().hide();
  }

  async play(step: MotionStep): Promise<void> {
    // Sans animation : le match, le moment que l'application cherche.
    if (step.instant) {
      this.phase.set('match');
      return;
    }

    await step.wait(700);
    await this.window().click('[data-like]', step);
    this.phase.set('liked');
    this.window().hide();
    await step.wait(700);
    this.phase.set('match');
    await step.wait(1200);

    await this.window().click('[data-write]', step);
    this.phase.set('chat');
    this.window().hide();

    for (let length = 1; length <= MESSAGE.length; length++) {
      this.typed.set(MESSAGE.slice(0, length));
      await step.wait(TYPING);
    }

    await this.window().click('[data-send]', step);
    this.sent.set(true);
    this.window().hide();
    await step.wait(900);
    this.answered.set(true);
    await step.wait(900);
  }
}
