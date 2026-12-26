import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import type { MotionStep } from '../motion-player';

export const TRAVEL = 800;

/**
 * La fenêtre commune aux scènes : même cadre et même hauteur d'un projet à
 * l'autre, et le curseur qui y joue la démonstration.
 */
@Component({
  selector: 'app-scene-window',
  templateUrl: './scene-window.component.html',
  styleUrl: './scene-window.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SceneWindowComponent {
  readonly url = input.required<string>();

  readonly cursor = signal({ x: 0, y: 0, shown: false, pressed: false });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  find(selector: string): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>(selector);
  }

  async point(selector: string, step: MotionStep): Promise<void> {
    const element = this.find(selector);
    const screen = this.find('.screen');

    if (!element || !screen) return;

    const box = screen.getBoundingClientRect();
    const rect = element.getBoundingClientRect();

    this.cursor.update((cursor) => ({
      ...cursor,
      shown: true,
      x: rect.left - box.left + Math.min(rect.width / 2, 40),
      y: rect.top - box.top + rect.height / 2,
    }));
    await step.wait(TRAVEL);
  }

  /** Le curseur suit ce qu'il fait glisser. */
  shift(x: number, y: number): void {
    this.cursor.update((cursor) => ({
      ...cursor,
      x: cursor.x + x,
      y: cursor.y + y,
    }));
  }

  async click(selector: string, step: MotionStep): Promise<void> {
    await this.point(selector, step);
    await this.press(step);
  }

  async press(step: MotionStep): Promise<void> {
    this.cursor.update((cursor) => ({ ...cursor, pressed: true }));
    await step.wait(260);
    this.cursor.update((cursor) => ({ ...cursor, pressed: false }));
  }

  hide(): void {
    this.cursor.update((cursor) => ({ ...cursor, shown: false }));
  }
}
