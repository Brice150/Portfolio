import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { MotionDrawComponent } from './gametime/motion-draw/motion-draw.component';
import { MotionGridComponent } from './gametime/motion-grid/motion-grid.component';
import { LifeRiseSceneComponent } from './life-rise/life-rise-scene.component';
import { PickmeSceneComponent } from './pickme/pickme-scene.component';
import { PortfolioSceneComponent } from './portfolio/portfolio-scene.component';
import { SceneWindowComponent } from './scene-window/scene-window.component';
import { SimulatorSceneComponent } from './simulator/simulator-scene.component';
import { SocleUiSceneComponent } from './socle-ui/socle-ui-scene.component';

/** La démonstration animée d'un projet, dans la même fenêtre pour tous. */
@Component({
  selector: 'app-project-scene',
  imports: [
    SceneWindowComponent,
    MotionGridComponent,
    MotionDrawComponent,
    LifeRiseSceneComponent,
    SocleUiSceneComponent,
    SimulatorSceneComponent,
    PortfolioSceneComponent,
    PickmeSceneComponent,
  ],
  templateUrl: './project-scene.component.html',
  styleUrl: './project-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSceneComponent {
  readonly slug = input.required<string>();

  readonly t = inject(LanguageService).t;

  /** Game Time alterne ses deux scènes dans la même fenêtre. */
  readonly drawing = signal(true);
}
