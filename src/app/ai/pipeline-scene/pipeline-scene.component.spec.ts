import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ThemeService } from '../../core/services/theme.service';
import { mount } from '../../../testing/mount';
import { PipelineSceneComponent } from './pipeline-scene.component';

describe('PipelineSceneComponent', () => {
  it('recrée la scène à la demande pour rejouer la séquence', async () => {
    const fixture = await mount(PipelineSceneComponent);
    const host = fixture.nativeElement as HTMLElement;
    const before = host.querySelector('.scene');

    host.querySelector<HTMLButtonElement>('.replay')?.click();
    fixture.detectChanges();

    expect(host.querySelector('.scene')).not.toBe(before);
  });

  it('retire le bouton quand les animations sont réduites', async () => {
    const fixture = await mount(PipelineSceneComponent);
    TestBed.inject(ThemeService).motion.set('reduced');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.replay')).toBeNull();
  });
});
