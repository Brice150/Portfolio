import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '../../../testing/mount';
import { CompanySceneComponent } from './company/company-scene.component';
import { LifeRiseSceneComponent } from './life-rise/life-rise-scene.component';
import { PickmeSceneComponent } from './pickme/pickme-scene.component';
import { PortfolioSceneComponent } from './portfolio/portfolio-scene.component';
import { ProjectSceneComponent } from './project-scene.component';
import { SocleUiSceneComponent } from './socle-ui/socle-ui-scene.component';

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

  it('montre les deux scènes de Game Time, une seule à la fois', async () => {
    const element = await host('gametime');

    expect(element.querySelector('.game > [hidden] app-motion-grid')).not.toBe(
      null,
    );
    expect(element.querySelectorAll('.game > [hidden]')).toHaveLength(1);
  });

  it('a sa démonstration pour Socle UI', async () => {
    const element = await host('socle-ui');

    expect(element.querySelector('app-socle-ui-scene')).not.toBeNull();
  });

  it('a une démonstration pour le site d’entreprise et le portfolio', async () => {
    const company = await host('site-entreprise');
    expect(company.querySelector('app-company-scene')).not.toBeNull();

    TestBed.resetTestingModule();
    const portfolio = await host('portfolio');
    expect(portfolio.querySelector('app-portfolio-scene')).not.toBeNull();
  });

  it('a sa démonstration pour Pick Me', async () => {
    const element = await host('pickme');

    expect(element.querySelector('app-pickme-scene')).not.toBeNull();
  });

  it('ne montre rien pour un projet inconnu', async () => {
    expect((await host('inconnu')).textContent?.trim()).toBe('');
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

  it('interroge Bob, déplace la tâche, puis recommence', async () => {
    const fixture = await mount(LifeRiseSceneComponent);
    const scene = fixture.componentInstance;
    TestBed.tick();
    expect(scene.page()).toBe('bob');

    await vi.advanceTimersByTimeAsync(7000);
    expect(scene.phase()).toBe('done');

    await vi.advanceTimersByTimeAsync(5000);
    expect(scene.columns()[1].tasks.map((task) => task.name)).toContain(
      'Accrocher les cadres',
    );

    await vi.advanceTimersByTimeAsync(5000);
    expect(scene.page()).toBe('bob');
  });

  it('retourne la carte, puis postule à une offre', async () => {
    const fixture = await mount(CompanySceneComponent);
    const scene = fixture.componentInstance;
    TestBed.tick();

    await vi.advanceTimersByTimeAsync(3000);
    expect(scene.flipped()).toBe(true);

    await vi.advanceTimersByTimeAsync(4500);
    expect(scene.page()).toBe('jobs');
    expect(scene.applied()).toBe(true);

    await vi.advanceTimersByTimeAsync(4500);
    expect(scene.page()).toBe('contact');
    expect(scene.sent()).toBe(true);
  });

  it('construit la page, puis change de couleur et de langue', async () => {
    const fixture = await mount(PortfolioSceneComponent);
    const scene = fixture.componentInstance;
    TestBed.tick();
    expect(scene.agent('title')).toBe('Développement');

    await vi.advanceTimersByTimeAsync(3500);
    expect(scene.ready()).toBe(true);

    await vi.advanceTimersByTimeAsync(5600);
    expect(scene.accent()).toBe('emerald');
    expect(scene.lang()).toBe('en');
  });

  it('like, matche, puis échange un message', async () => {
    const fixture = await mount(PickmeSceneComponent);
    const scene = fixture.componentInstance;
    TestBed.tick();

    await vi.advanceTimersByTimeAsync(4000);
    expect(scene.phase()).toBe('match');

    await vi.advanceTimersByTimeAsync(7000);
    expect(scene.phase()).toBe('chat');
    expect(scene.answered()).toBe(true);
  });

  it('bascule en thème sombre depuis la palette de Socle UI', async () => {
    const fixture = await mount(SocleUiSceneComponent);
    const scene = fixture.componentInstance;
    TestBed.tick();

    await vi.advanceTimersByTimeAsync(2800);
    expect(scene.open()).toBe(true);
    expect(scene.results().map((command) => command.label)).toEqual([
      'Passer en thème sombre',
    ]);

    await vi.advanceTimersByTimeAsync(2500);
    expect(scene.dark()).toBe(true);

    await vi.advanceTimersByTimeAsync(4500);
    expect(scene.tab()).toBe('charts');
    expect(scene.saved()).toBe(true);
  });

  it('passe du dessin à la grille dans la même fenêtre', async () => {
    const fixture = await mount(ProjectSceneComponent, {
      inputs: { slug: 'gametime' },
    });
    TestBed.tick();

    // Le faux observateur dit les deux scènes visibles : on guette la bascule.
    const seen: boolean[] = [];
    for (let elapsed = 0; elapsed < 20000; elapsed += 500) {
      await vi.advanceTimersByTimeAsync(500);
      seen.push(fixture.componentInstance.drawing());
    }

    expect(seen).toContain(false);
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

    expect(scene.page()).toBe('tasks');
    expect(scene.columns()[1].tasks).toHaveLength(2);
  });
});

describe('les scènes sans animation ni repères', () => {
  it('montrent directement la carte retournée et la page construite', async () => {
    const step = {
      instant: true,
      wait: () => Promise.resolve(),
      check: () => undefined,
    };
    const company = (await mount(CompanySceneComponent)).componentInstance;
    await company.play(step);
    expect(company.flipped()).toBe(true);

    TestBed.resetTestingModule();
    const portfolio = (await mount(PortfolioSceneComponent)).componentInstance;
    await portfolio.play(step);
    expect(portfolio.ready()).toBe(true);

    TestBed.resetTestingModule();
    const pickme = (await mount(PickmeSceneComponent)).componentInstance;
    await pickme.play(step);
    expect(pickme.phase()).toBe('match');
  });

  const step = (instant: boolean) => ({
    instant,
    wait: () => Promise.resolve(),
    check: () => undefined,
  });

  it('montre directement la tâche déplacée et la palette ouverte', async () => {
    const life = (await mount(LifeRiseSceneComponent)).componentInstance;
    await life.play(step(true));
    expect(life.columns()[1].tasks).toHaveLength(2);

    TestBed.resetTestingModule();
    const socle = (await mount(SocleUiSceneComponent)).componentInstance;
    await socle.play(step(true));
    expect(socle.open()).toBe(true);
  });

  it('va au bout du scénario même si rien n’est rendu', async () => {
    const fixture = await mount(LifeRiseSceneComponent);
    (fixture.nativeElement as HTMLElement).replaceChildren();

    await fixture.componentInstance.play(step(false));

    expect(fixture.componentInstance.phase()).toBe('done');
  });
});
