import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  DRAWING_SECONDS,
  GUESSES,
  MotionDrawComponent,
  SECONDS_PER_STROKE,
  STROKES,
} from './motion-draw.component';

const instantStep = {
  instant: true,
  wait: () => Promise.resolve(),
  check: () => undefined,
};

describe('MotionDrawComponent', () => {
  let fixture: ComponentFixture<MotionDrawComponent>;
  let component: MotionDrawComponent;

  beforeEach(() => {
    fixture = TestBed.createComponent(MotionDrawComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('part d une toile vierge', () => {
    component.reset();
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('.stroke.is-drawn')).toHaveLength(0);
    expect(element.querySelector('.pen')).toBeNull();
    expect(element.querySelectorAll('.guess')).toHaveLength(0);
  });

  it('suit le trait en cours avec la mine', () => {
    component.current.set(1);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('.stroke.is-drawn')).toHaveLength(2);
    expect(element.querySelector('.pen')).not.toBeNull();
  });

  it('finit le dessin et la bonne reponse tombe', async () => {
    component.reset();
    await component.play(instantStep);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('.stroke.is-drawn')).toHaveLength(
      STROKES.length,
    );
    expect(element.querySelector('.pen')).toBeNull();
    expect(element.querySelectorAll('.guess')).toHaveLength(GUESSES.length);
    expect(element.querySelector('.is-found')?.textContent).toContain('phare');
    expect(component.seconds()).toBe(
      DRAWING_SECONDS - STROKES.length * SECONDS_PER_STROKE,
    );
  });

  it('ne passe la main que si elle alterne', () => {
    let over = 0;
    component.over.subscribe(() => over++);

    expect(component.finished()).toBe(false);
    fixture.componentRef.setInput('alternate', true);
    expect(component.finished()).toBe(true);
    expect(over).toBe(1);
  });
});
