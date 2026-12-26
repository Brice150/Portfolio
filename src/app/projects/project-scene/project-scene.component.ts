import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { MotionDrawComponent } from './gametime/motion-draw/motion-draw.component';
import { MotionGridComponent } from './gametime/motion-grid/motion-grid.component';
import { LifeRiseSceneComponent } from './life-rise/life-rise-scene.component';

/** Les scènes animées de la page d’accueil de chaque application. */
@Component({
  selector: 'app-project-scene',
  imports: [MotionGridComponent, MotionDrawComponent, LifeRiseSceneComponent],
  templateUrl: './project-scene.component.html',
  styleUrl: './project-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSceneComponent {
  readonly slug = input.required<string>();

  readonly t = inject(LanguageService).t;
}
