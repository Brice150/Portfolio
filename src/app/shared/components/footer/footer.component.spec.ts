import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'ngx-sonner';
import { mount, textOf } from '../../../../testing/mount';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('affiche l’année courante', async () => {
    const fixture = await mount(FooterComponent);

    expect(textOf(fixture)).toContain(String(new Date().getFullYear()));
  });

  it('signale le téléchargement du CV par un toast', async () => {
    const fixture = await mount(FooterComponent);
    const success = vi.spyOn(toast, 'success');

    fixture.componentInstance.onCvDownload();

    expect(success).toHaveBeenCalledOnce();
  });

  it('remonte en haut et y ramène aussi le focus clavier', async () => {
    const scrollTo = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => undefined);

    const anchor = document.createElement('a');
    anchor.id = 'haut-de-page';
    anchor.tabIndex = -1;
    document.body.appendChild(anchor);

    const fixture = await mount(FooterComponent);
    fixture.componentInstance.scrollToTop();

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    // Sans cela, l'utilisateur clavier reste coincé en bas du document.
    expect(document.activeElement).toBe(anchor);

    anchor.remove();
  });
});

afterEach(() => vi.restoreAllMocks());
