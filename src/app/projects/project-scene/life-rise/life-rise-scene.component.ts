import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  startMotion,
  type MotionScript,
  type MotionStep,
} from '../motion-player';

const MOVED = 'Accrocher les cadres';
const COLUMNS = ['À Faire', 'En Cours', 'Terminées'];
const TASKS = [
  { name: 'Vitrifier le parquet', column: 0 },
  { name: MOVED, column: 0 },
  { name: 'Poncer le parquet', column: 1 },
  { name: 'Choisir la peinture', column: 2 },
];
const DAY = [
  { time: '08:00', name: 'Porridge protéiné', done: true },
  { time: '14:00', name: 'Point client', done: true },
  { time: '18:30', name: 'Haut du corps A', done: false },
  { time: '19:00', name: 'Salade de quinoa', done: false },
];
const CHECKED = 2;
const TRAVEL = 800;

/**
 * Version courte de la démonstration de Life Rise : une tâche change de
 * colonne, puis une activité est cochée sur le tableau de bord.
 */
@Component({
  selector: 'app-life-rise-scene',
  templateUrl: './life-rise-scene.component.html',
  styleUrl: './life-rise-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LifeRiseSceneComponent implements MotionScript {
  readonly page = signal<'tasks' | 'dashboard'>('tasks');
  readonly tasks = signal(TASKS);
  readonly day = signal(DAY);
  readonly cursor = signal({ x: 0, y: 0, shown: false, pressed: false });
  readonly drag = signal<{ x: number; y: number } | null>(null);

  readonly columns = computed(() =>
    COLUMNS.map((title, index) => ({
      title,
      tasks: this.tasks().filter((task) => task.column === index),
    })),
  );
  readonly doneCount = computed(
    () => this.day().filter((entry) => entry.done).length,
  );
  readonly moved = MOVED;

  private readonly screen =
    viewChild.required<ElementRef<HTMLElement>>('screen');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.page.set('tasks');
    this.tasks.set(TASKS);
    this.day.set(DAY);
    this.drag.set(null);
    this.cursor.set({ x: 0, y: 0, shown: false, pressed: false });
  }

  async play(step: MotionStep): Promise<void> {
    // Sans animation : l'image finale, tâche déplacée.
    if (step.instant) {
      this.move();
      return;
    }

    const card = this.find('[data-moved]');
    const target = this.find('[data-column="1"] .drop');

    await this.point(card, step);
    await this.press(step);

    if (card && target) {
      const from = card.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const x = to.left - from.left;
      const y = to.top - from.top;

      this.drag.set({ x, y });
      this.cursor.update((cursor) => ({
        ...cursor,
        x: cursor.x + x,
        y: cursor.y + y,
      }));
      await step.wait(TRAVEL + 100);
    }

    this.move();
    await step.wait(900);

    await this.point(this.find('[data-link="dashboard"]'), step);
    await this.press(step);
    this.page.set('dashboard');
    await step.wait(600);

    await this.point(this.find('[data-check]'), step);
    await this.press(step);
    this.day.update((day) =>
      day.map((entry, index) =>
        index === CHECKED ? { ...entry, done: true } : entry,
      ),
    );
    await step.wait(900);
    this.cursor.update((cursor) => ({ ...cursor, shown: false }));
  }

  private move(): void {
    this.drag.set(null);
    this.tasks.update((tasks) =>
      tasks.map((task) =>
        task.name === MOVED ? { ...task, column: 1 } : task,
      ),
    );
  }

  private find(selector: string): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>(selector);
  }

  private async point(
    element: HTMLElement | null,
    step: MotionStep,
  ): Promise<void> {
    if (!element) return;

    const box = this.screen().nativeElement.getBoundingClientRect();
    const rect = element.getBoundingClientRect();

    this.cursor.update((cursor) => ({
      ...cursor,
      shown: true,
      x: rect.left - box.left + Math.min(rect.width / 2, 40),
      y: rect.top - box.top + rect.height / 2,
    }));
    await step.wait(TRAVEL);
  }

  private async press(step: MotionStep): Promise<void> {
    this.cursor.update((cursor) => ({ ...cursor, pressed: true }));
    await step.wait(260);
    this.cursor.update((cursor) => ({ ...cursor, pressed: false }));
  }
}
