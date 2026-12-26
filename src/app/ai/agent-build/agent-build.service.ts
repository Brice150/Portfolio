import { Injectable } from '@angular/core';

/** La construction ne se joue qu’une fois par chargement du site. */
@Injectable({ providedIn: 'root' })
export class AgentBuildMemory {
  played = false;
}
