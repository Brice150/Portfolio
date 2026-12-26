import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';

/**
 * La chaîne des agents en motion design. L'état au repos est l'image finale :
 * c'est elle qu'on voit sans JavaScript ou avec les animations réduites.
 */
@Component({
  selector: 'app-pipeline-scene',
  imports: [IconComponent, RevealDirective],
  templateUrl: './pipeline-scene.component.html',
  styleUrl: './pipeline-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PipelineSceneComponent {
  private readonly languageService = inject(LanguageService);
  private readonly themeService = inject(ThemeService);

  readonly t = this.languageService.t;
  readonly motion = this.themeService.motion;

  /** Chaque relecture recrée la scène, ce qui relance ses animations. */
  readonly run = signal(0);

  replay(): void {
    this.run.update((run) => run + 1);
  }
}
