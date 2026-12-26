import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '../../../testing/mount';
import { LifeRiseSceneComponent } from './life-rise/life-rise-scene.component';
import { ProjectSceneComponent } from './project-scene.component';

/** Rend la scène visible dès qu'elle est observée. */
class Visible {
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe(): void {
    this.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();
}

describe('ProjectSceneComponent', () => {
  const host = async (slug: string) =>
    (await mount(ProjectSceneComponent, { inputs: { slug } }))
      .nativeElement as HTMLElement;

  it('montre les deux scènes de Game Time', async () => {
    const element = await host('gametime');

    expect(element.querySelector('app-motion-grid')).not.toBeNull();
    expect(element.querySelector('app-motion-draw')).not.toBeNull();
  });

  it('ne montre rien pour un autre projet', async () => {
    expect((await host('pickme')).querySelector('figure')).toBeNull();
  });
});

describe('les scènes en mouvement', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', Visible);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('déplace la tâche puis coche une activité, avant de recommencer', async () => {
    const fixture = await mount(LifeRiseSceneComponent);
    const scene = fixture.componentInstance;
    TestBed.tick();

    await vi.advanceTimersByTimeAsync(3000);
    expect(scene.columns()[1].tasks.map((task) => task.name)).toContain(
      'Accrocher les cadres',
    );

    await vi.advanceTimersByTimeAsync(5000);
    expect(scene.page()).toBe('dashboard');
    expect(scene.doneCount()).toBe(3);

    await vi.advanceTimersByTimeAsync(5000);
    expect(scene.page()).toBe('tasks');
  });

  it('joue la grille et le dessin de Game Time', async () => {
    const fixture = await mount(ProjectSceneComponent, {
      inputs: { slug: 'gametime' },
    });
    const element = fixture.nativeElement as HTMLElement;
    TestBed.tick();

    await vi.advanceTimersByTimeAsync(9000);
    fixture.detectChanges();

    expect(element.querySelectorAll('.stroke.is-drawn').length).toBeGreaterThan(
      5,
    );
    expect(element.querySelectorAll('.guess').length).toBeGreaterThan(0);
  });
});

describe('LifeRiseSceneComponent sans animation', () => {
  it('montre directement la tâche déplacée', async () => {
    const fixture = await mount(LifeRiseSceneComponent);
    const scene = fixture.componentInstance;

    scene.reset();
    await scene.play({
      instant: true,
      wait: () => Promise.resolve(),
      check: () => undefined,
    });

    expect(scene.columns()[1].tasks).toHaveLength(2);
  });
});

describe('LifeRiseSceneComponent sans repères à viser', () => {
  afterEach(() => vi.useRealTimers());

  it('va au bout du scénario même si rien n’est rendu', async () => {
    vi.useFakeTimers();
    const fixture = await mount(LifeRiseSceneComponent);
    const scene = fixture.componentInstance;
    (fixture.nativeElement as HTMLElement).replaceChildren();

    const done = scene.play({
      instant: false,
      wait: () => Promise.resolve(),
      check: () => undefined,
    });
    await done;

    expect(scene.doneCount()).toBe(3);
  });
});
