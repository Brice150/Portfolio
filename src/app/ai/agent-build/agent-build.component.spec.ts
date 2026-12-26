import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '../../../testing/mount';
import { AiComponent } from '../ai.component';

const TARGETS = 'app-page-hero :is(.eyebrow, h1, .lead, .gain, .meta)';

describe('AgentBuildComponent', () => {
  afterEach(() => vi.useRealTimers());

  const setup = async () => {
    vi.useFakeTimers();
    const fixture = await mount(AiComponent);
    await vi.advanceTimersByTimeAsync(0);
    TestBed.tick();
    const host = fixture.nativeElement as HTMLElement;
    const advance = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };

    return { host, advance };
  };

  it('fait construire la page par les agents, puis l’annonce prête', async () => {
    const { host, advance } = await setup();

    await advance(700);
    expect(host.querySelectorAll('.cursor').length).toBe(2);

    await advance(2600);
    expect(host.querySelectorAll('.cursor').length).toBe(0);
    expect(host.querySelectorAll(`${TARGETS}.is-built`).length).toBe(5);
    expect(host.querySelector('.ready')).not.toBeNull();

    await advance(2000);
    expect(host.querySelector('.ready')).toBeNull();
  });

  it('termine d’un coup au premier geste du visiteur', async () => {
    const { host, advance } = await setup();

    await advance(200);
    document.dispatchEvent(new Event('pointerdown'));
    await advance(0);

    expect(host.querySelectorAll('.cursor').length).toBe(0);
    expect(host.querySelectorAll(`${TARGETS}.is-built`).length).toBe(5);
  });

  it('ne rejoue pas à la deuxième visite', async () => {
    const first = await setup();
    await first.advance(5000);

    const second = TestBed.createComponent(AiComponent);
    second.detectChanges();
    TestBed.tick();
    const host = second.nativeElement as HTMLElement;

    expect(host.querySelectorAll('.cursor').length).toBe(0);
    expect(host.querySelectorAll(`${TARGETS}.is-built`).length).toBe(5);
  });

  it('affiche la page d’emblée quand les animations sont réduites', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { host } = await setup();

    expect(host.querySelectorAll(`${TARGETS}.is-built`).length).toBe(5);
    vi.unstubAllGlobals();
  });

  it('ne place aucun curseur quand il n’y a rien à construire', async () => {
    const { host, advance } = await setup();
    host.querySelector('app-page-hero')?.remove();

    await advance(700);

    expect(host.querySelectorAll('.cursor').length).toBe(0);
  });
});
