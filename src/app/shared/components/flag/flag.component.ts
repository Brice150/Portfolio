import { Component, input } from '@angular/core';
import { Lang } from '../../../core/i18n/lang';

@Component({
  selector: 'app-flag',
  templateUrl: './flag.component.html',
  styleUrl: './flag.component.css',
})
export class FlagComponent {
  readonly lang = input.required<Lang>();
}
