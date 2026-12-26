import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  viewChildren,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';

/**
 * Les animations de la page d’accueil de chaque application, filmées telles
 * quelles : le rendu est le leur, sans recopier leur code ici.
 */
const SCENES: Record<string, readonly { file: string; label: SceneLabel }[]> = {
  'life-rise': [
    { file: 'liferise-tableau', label: 'dashboard' },
    { file: 'liferise-organisation', label: 'organization' },
  ],
  gametime: [
    { file: 'gametime-grille', label: 'grid' },
    { file: 'gametime-dessin', label: 'drawing' },
  ],
};

type SceneLabel = 'dashboard' | 'organization' | 'grid' | 'drawing';

@Component({
  selector: 'app-project-scene',
  templateUrl: './project-scene.component.html',
  styleUrl: './project-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSceneComponent {
  readonly slug = input.required<string>();

  readonly t = inject(LanguageService).t;
  private readonly themeService = inject(ThemeService);
  private readonly videos = viewChildren<ElementRef<HTMLVideoElement>>('video');

  readonly scenes = computed(() => SCENES[this.slug()] ?? []);

  /** Les vidéos que le visiteur a arrêtées lui-même ne repartent pas seules. */
  private readonly stopped = new WeakSet<Element>();
  private readonly leaving = new WeakSet<Element>();

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.show(entry.target as HTMLVideoElement, entry.isIntersecting);
          }
        },
        { threshold: 0.35 },
      );

      for (const video of this.videos()) {
        observer.observe(video.nativeElement);
      }

      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  onPause(video: HTMLVideoElement): void {
    if (!this.leaving.delete(video)) this.stopped.add(video);
  }

  onPlay(video: HTMLVideoElement): void {
    this.stopped.delete(video);
  }

  private show(video: HTMLVideoElement, visible: boolean): void {
    if (!visible) {
      if (!video.paused) {
        this.leaving.add(video);
        video.pause();
      }
      return;
    }

    const reduced =
      this.themeService.motion() === 'reduced' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduced || this.stopped.has(video)) return;

    video.muted = true;
    // Un navigateur peut refuser la lecture automatique : l’image reste.
    void video.play()?.catch(() => undefined);
  }
}
