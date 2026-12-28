import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AnalyticsService } from './core/services/analytics.service';
import { PointerEffectsService } from './core/services/pointer-effects.service';
import { mount } from '../testing/mount';
import { AppComponent } from './app.component';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class BlankComponent {}

describe('AppComponent', () => {
  // jsdom n’a pas matchMedia, que le toaster interroge pour le thème système.
  beforeAll(() =>
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
    })),
  );
  // Retiré après tous les tests : le toaster s’en sert encore à sa destruction.
  afterAll(() => vi.unstubAllGlobals());

  it('affiche l’espace admin seul, sans l’habillage du site', async () => {
    const fixture = await mount(AppComponent, {
      routes: [{ path: '**', component: BlankComponent }],
    });
    const host = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/admin?x=1');
    fixture.detectChanges();
    expect(host.querySelector('app-header')).toBeNull();
    expect(host.querySelector('app-footer')).toBeNull();

    await router.navigateByUrl('/administration');
    fixture.detectChanges();
    expect(host.querySelector('app-header')).toBeTruthy();
  });

  it('assemble l’entête, la zone de routage et le pied de page', async () => {
    const fixture = await mount(AppComponent);
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('app-header')).toBeTruthy();
    expect(host.querySelector('router-outlet')).toBeTruthy();
    expect(host.querySelector('app-footer')).toBeTruthy();
  });

  it('branche les effets du pointeur sur le fond et les débranche à la fin', async () => {
    const detach = vi.fn();
    const attach = vi
      .spyOn(PointerEffectsService.prototype, 'attach')
      .mockReturnValue(detach);

    const fixture = await mount(AppComponent);
    await fixture.whenStable();

    expect(attach).toHaveBeenCalledWith(
      (fixture.nativeElement as HTMLElement).querySelector('.ambience'),
    );

    fixture.destroy();
    expect(detach).toHaveBeenCalled();
    attach.mockRestore();
  });

  it('démarre la mesure d’audience après le premier affichage', async () => {
    const init = vi
      .spyOn(AnalyticsService.prototype, 'init')
      .mockImplementation(() => undefined);

    const fixture = await mount(AppComponent);
    await fixture.whenStable();
    await vi.waitFor(() => expect(init).toHaveBeenCalled());

    init.mockRestore();
  });
});
