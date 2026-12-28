import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { ToasterLabelsDirective } from '@brice150/socle-ui/toaster-labels';
import { NgxSonnerToaster } from 'ngx-sonner';
import { filter, map } from 'rxjs';
import { LanguageService } from './core/services/language.service';
import { PointerEffectsService } from './core/services/pointer-effects.service';
import { ThemeService } from './core/services/theme.service';
import { CommandPaletteComponent } from './shared/components/command-palette/command-palette.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { HeaderComponent } from './shared/components/header/header.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    NgxSonnerToaster,
    ToasterLabelsDirective,
    CommandPaletteComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly t = inject(LanguageService).t;
  readonly theme = inject(ThemeService).theme;

  private readonly router = inject(Router);

  /** L'espace admin s'affiche seul, sans l'entête ni le pied de page du site. */
  readonly bare = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => isAdminUrl(event.urlAfterRedirects)),
    ),
    { initialValue: isAdminUrl(this.router.url) },
  );

  private readonly ambience =
    viewChild.required<ElementRef<HTMLElement>>('ambience');

  constructor() {
    const pointerEffects = inject(PointerEffectsService);
    const destroyRef = inject(DestroyRef);
    const injector = inject(Injector);

    afterNextRender(() => {
      // Mesure d'audience hors du bundle initial : chargée une fois la page affichée.
      // L'application peut avoir été détruite entre-temps (tests, rechargement).
      void import('./core/services/analytics.service').then(
        ({ AnalyticsService }) => {
          if (!destroyRef.destroyed) injector.get(AnalyticsService).init();
        },
      );
      const detach = pointerEffects.attach(this.ambience().nativeElement);
      destroyRef.onDestroy(detach);
    });
  }
}

const isAdminUrl = (url: string): boolean => /^\/admin(?:[/?#]|$)/.test(url);
