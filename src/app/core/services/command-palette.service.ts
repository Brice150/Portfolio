import { signal, Service } from '@angular/core';

/** État d'ouverture de la palette, partagé entre l'entête et la palette. */
@Service()
export class CommandPaletteService {
  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((open) => !open);
  }
}
