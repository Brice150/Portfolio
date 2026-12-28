import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  viewChild,
} from '@angular/core';
import {
  startMotion,
  type MotionScript,
  type MotionStep,
} from '../motion-player';
import { SceneWindowComponent } from '../scene-window/scene-window.component';

const COMMANDS = [
  { group: 'Pages', label: 'Composants' },
  { group: 'Pages', label: 'Jetons de couleur' },
  { group: 'Actions', label: 'Passer en thème sombre' },
  { group: 'Actions', label: 'Copier l’installation' },
];
const QUERY = 'thè';
const TYPING = 220;

/**
 * La palette de commandes bascule la page en thème sombre, puis les onglets
 * affichent les graphiques et un bouton déclenche une notification.
 */
@Component({
  selector: 'app-socle-ui-scene',
  imports: [SceneWindowComponent],
  templateUrl: './socle-ui-scene.component.html',
  styleUrl: './socle-ui-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocleUiSceneComponent implements MotionScript {
  readonly open = signal(false);
  readonly query = signal('');
  readonly dark = signal(false);
  readonly tab = signal<'tasks' | 'charts'>('tasks');
  readonly saved = signal(false);

  readonly results = computed(() => {
    const query = this.query().toLowerCase();

    return COMMANDS.filter((command) =>
      command.label.toLowerCase().includes(query),
    );
  });

  private readonly window = viewChild.required(SceneWindowComponent);

  constructor() {
    startMotion(this);
  }

  reset(): void {
    this.open.set(false);
    this.query.set('');
    this.dark.set(false);
    this.tab.set('tasks');
    this.saved.set(false);
    this.window().hide();
  }

  async play(step: MotionStep): Promise<void> {
    // Sans animation : la palette ouverte, c'est le composant présenté.
    if (step.instant) {
      this.open.set(true);
      return;
    }

    await this.window().click('[data-trigger]', step);
    this.open.set(true);
    await step.wait(600);
    this.window().hide();

    for (let length = 1; length <= QUERY.length; length++) {
      this.query.set(QUERY.slice(0, length));
      await step.wait(TYPING);
    }
    await step.wait(500);

    await this.window().click('[data-result]', step);
    this.open.set(false);
    this.dark.set(true);
    await step.wait(900);

    await this.window().click('[data-charts]', step);
    this.tab.set('charts');
    await step.wait(1200);

    await this.window().click('[data-save]', step);
    this.saved.set(true);
    this.window().hide();
    await step.wait(1200);
  }
}
