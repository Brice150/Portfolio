import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import {
  startMotion,
  type MotionScript,
  type MotionStep,
} from '../../motion-player';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

export interface Stroke {
  d: string;
  color: 'ink' | 'accent' | 'sea' | 'sun';
  ms: number;
}

export interface Guess {
  // Nombre de traits poses quand la proposition tombe.
  after: number;
  who: string;
  text: string;
  found?: boolean;
}

// Un phare sur son rocher, trait apres trait, comme au Pictionary.
export const STROKES: Stroke[] = [
  { d: 'M108 158 Q132 138 160 142 Q190 136 214 158', color: 'ink', ms: 650 },
  { d: 'M140 141 L148 62', color: 'ink', ms: 420 },
  { d: 'M180 140 L172 62', color: 'ink', ms: 420 },
  { d: 'M145 62 L175 62 L175 56 L145 56 Z', color: 'ink', ms: 500 },
  { d: 'M150 56 L150 40 L170 40 L170 56', color: 'ink', ms: 420 },
  { d: 'M146 40 L160 24 L174 40 Z', color: 'accent', ms: 450 },
  { d: 'M145 112 L175 112 M147 90 L173 90', color: 'accent', ms: 450 },
  { d: 'M142 46 L84 30 M142 50 L86 62', color: 'sun', ms: 500 },
  { d: 'M178 46 L236 30 M178 50 L234 62', color: 'sun', ms: 500 },
  {
    d: 'M24 164 q16 -12 32 0 t32 0 t32 0 M200 166 q16 -12 32 0 t32 0 t32 0',
    color: 'sea',
    ms: 800,
  },
  {
    d: 'M52 182 q16 -12 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0',
    color: 'sea',
    ms: 800,
  },
];

export const GUESSES: Guess[] = [
  { after: 3, who: 'Tom 🐧', text: 'Une tour ?' },
  { after: 6, who: 'Léa 🦊', text: 'Une fusée ?' },
  { after: 9, who: 'Tom 🐧', text: 'Un phare !', found: true },
];

export const DRAWING_SECONDS = 90;
export const SECONDS_PER_STROKE = 5;

// Pictionary en direct : le dessin se trace sous les yeux pendant que les
// propositions des autres joueurs arrivent.
@Component({
  selector: 'app-motion-draw',
  templateUrl: './motion-draw.component.html',
  styleUrls: ['../motion-stage.css', './motion-draw.component.css'],
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MotionDrawComponent implements MotionScript {
  readonly strokes = STROKES;
  // Trait en cours ; `strokes.length` quand le dessin est fini.
  readonly current = signal(-1);
  readonly guesses = signal<Guess[]>([]);
  readonly seconds = signal(DRAWING_SECONDS);

  /** La scène cède la place à la suivante une fois jouée. */
  readonly alternate = input(false);
  readonly over = output<void>();

  constructor() {
    startMotion(this);
  }

  finished(): boolean {
    if (this.alternate()) {
      this.over.emit();
    }

    return this.alternate();
  }

  reset(): void {
    this.current.set(-1);
    this.guesses.set([]);
    this.seconds.set(DRAWING_SECONDS);
  }

  async play(step: MotionStep): Promise<void> {
    for (const [index, stroke] of STROKES.entries()) {
      this.current.set(index);
      await step.wait(stroke.ms + 120);
      this.seconds.update((seconds) => seconds - SECONDS_PER_STROKE);
      this.guess(index + 1);
    }
    this.current.set(STROKES.length);
  }

  private guess(drawn: number): void {
    const guess = GUESSES.find(({ after }) => after === drawn);
    if (guess) {
      this.guesses.update((all) => [...all, guess]);
    }
  }
}
