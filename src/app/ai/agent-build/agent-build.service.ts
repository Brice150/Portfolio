import { Service } from '@angular/core';

/** La construction ne se joue qu’une fois par chargement du site. */
@Service()
export class AgentBuildMemory {
  played = false;
}
