import { describe, expect, it } from 'vitest';
import { mount } from '../../../testing/mount';
import { ProjectSceneComponent } from './project-scene.component';

describe('ProjectSceneComponent', () => {
  const sources = async (slug: string) => {
    const fixture = await mount(ProjectSceneComponent, { inputs: { slug } });
    const host = fixture.nativeElement as HTMLElement;

    return [...host.querySelectorAll('video')].map((video) =>
      video.getAttribute('src'),
    );
  };

  it('montre les scènes de la page d’accueil de chaque application', async () => {
    expect(await sources('gametime')).toEqual([
      'assets/videos/gametime-grille.mp4',
      'assets/videos/gametime-dessin.mp4',
    ]);
  });

  it('ne montre rien pour un autre projet', async () => {
    expect(await sources('pickme')).toEqual([]);
  });
});
