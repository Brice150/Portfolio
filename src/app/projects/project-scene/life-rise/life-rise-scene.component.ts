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
import {
  SceneWindowComponent,
  TRAVEL,
} from '../scene-window/scene-window.component';

const MOVED = 'Accrocher les cadres';
const COLUMNS = ['À Faire', 'En Cours', 'Terminées'];
const TASKS = [
  { name: 'Vitrifier le parquet', column: 0 },
  { name: MOVED, column: 0 },
  { name: 'Poncer le parquet', column: 1 },
  { name: 'Choisir la peinture', column: 2 },
];
export const REQUEST = 'Ajoute une soirée crêpes samedi avec Julien';
const TYPING = 40;

export type BobPhase = 'typing' | 'thinking' | 'asking' | 'done';

/**
 * Version courte de la démonstration de Life Rise : Bob, l'assistant, crée un
 * événement après confirmation, puis une tâche change de colonne.
 */
@Component({
  selector: 'app-life-rise-scene',
  imports: [SceneWindowComponent],
  templateUrl: './life-rise-scene.component.html',
  styleUrl: './life-rise-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LifeRiseSceneComponent implements MotionScript {
  readonly page = signal<'tasks' | 'bob'>('bob');
  readonly tasks = signal(TASKS);
  readonly drag = signal<{ x: number; y: number } | null>(null);
  readonly typed = signal('');
  readonly phase = signal<BobPhase>('typing');

  readonly columns = computed(() =>
    COLUMNS.map((title, index) => ({
      title,
      tasks: this.tasks().filter((task) => task.column === index),
    })),
  );
  readonly moved = MOVED;

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.page.set('bob');
    this.tasks.set(TASKS);
    this.drag.set(null);
    this.typed.set('');
    this.phase.set('typing');
    this.window().hide();
  }

  async play(step: MotionStep): Promise<void> {
    // Sans animation : l'image finale, tâche déplacée.
    if (step.instant) {
      this.page.set('tasks');
      this.move();
      return;
    }

    for (let length = 1; length <= REQUEST.length; length++) {
      this.typed.set(REQUEST.slice(0, length));
      await step.wait(TYPING);
    }

    await this.window().click('[data-send]', step);
    this.phase.set('thinking');
    await step.wait(900);
    this.phase.set('asking');
    await step.wait(900);

    await this.window().click('[data-confirm]', step);
    this.phase.set('done');
    await step.wait(900);

    await this.window().click('[data-link="tasks"]', step);
    this.page.set('tasks');
    await step.wait(500);

    await this.dragTask(step);
    this.window().hide();
    await step.wait(900);
  }

  private async dragTask(step: MotionStep): Promise<void> {
    await this.window().click('[data-moved]', step);

    const card = this.window().find('[data-moved]');
    const target = this.window().find('[data-column="1"] .drop');

    if (card && target) {
      const from = card.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const x = to.left - from.left;
      const y = to.top - from.top;

      this.drag.set({ x, y });
      this.window().shift(x, y);
      await step.wait(TRAVEL + 100);
    }

    this.move();
  }

  private move(): void {
    this.drag.set(null);
    // La carte se range en fin de colonne, là où le curseur la lâche.
    this.tasks.update((tasks) => [
      ...tasks.filter((task) => task.name !== MOVED),
      { name: MOVED, column: 1 },
    ]);
  }
}
