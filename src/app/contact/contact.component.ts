import { ButtonComponent } from '@brice150/socle-ui/button';
import { DOCUMENT } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  email,
  FieldState,
  form,
  FormField,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { InputComponent } from '@brice150/socle-ui/input';
import { TextareaComponent } from '@brice150/socle-ui/textarea';
import { toast } from 'ngx-sonner';
import { profile } from '../shared/data/profile';
import { IconName } from '../core/interfaces/icon';
import { fromDictionary } from '../core/i18n/localize';
import { AnalyticsService } from '../core/services/analytics.service';
import { LanguageService } from '../core/services/language.service';
import { SeoService } from '../core/services/seo.service';
import { IconComponent } from '../shared/components/icon/icon.component';
import { PageHeroComponent } from '../shared/components/page-hero/page-hero.component';
import { CopyTextDirective } from '../shared/directives/copy-text.directive';
import { RevealDirective } from '../shared/directives/reveal.directive';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mbjbjwpk';
const MESSAGE_MAX_LENGTH = 1500;

type FormStatus = 'idle' | 'sending' | 'sent' | 'error';

interface ContactChannel {
  icon: IconName;
  label: string;
  value: string;
  href: string;
  hint: string;
}

const EMPTY = { name: '', email: '', message: '', website: '' };

@Component({
  selector: 'app-contact',
  imports: [
    ButtonComponent,
    FormField,
    InputComponent,
    TextareaComponent,
    PageHeroComponent,
    IconComponent,
    RevealDirective,
    CopyTextDirective,
  ],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly seoService = inject(SeoService);
  private readonly document = inject(DOCUMENT);
  private readonly languageService = inject(LanguageService);
  private readonly analyticsService = inject(AnalyticsService);

  readonly t = this.languageService.t;
  readonly format = this.languageService.format;

  readonly profile = profile;
  readonly messageMaxLength = MESSAGE_MAX_LENGTH;

  readonly status = signal<FormStatus>('idle');

  private readonly errorStatus = signal<number | null>(null);

  readonly errorMessage = computed(() => {
    const status = this.errorStatus();
    const contact = this.t().contact;

    if (status === null) return '';
    if (status === 0) return contact.errorOffline;
    if (status === 429) return contact.errorRateLimited;
    if (status >= 400 && status < 500) return contact.errorRejected;

    return contact.errorUnavailable;
  });

  readonly model = signal({ ...EMPTY });
  readonly form = form(this.model, (path) => {
    required(path.name);
    minLength(path.name, 2);
    maxLength(path.name, 60);
    required(path.email);
    email(path.email);
    maxLength(path.email, 120);
    required(path.message);
    minLength(path.message, 20);
    maxLength(path.message, MESSAGE_MAX_LENGTH);
  });

  readonly isSending = computed(() => this.status() === 'sending');

  readonly channels = computed<ContactChannel[]>(() => {
    const contact = this.t().contact;

    return [
      {
        icon: 'linkedin',
        label: 'LinkedIn',
        value: 'brice-lecomte',
        href: profile.linkedin,
        hint: contact.linkedinHint,
      },
      {
        icon: 'github',
        label: 'GitHub',
        value: 'Brice150',
        href: profile.github,
        hint: contact.githubHint,
      },
    ];
  });

  readonly nameError = computed(() => {
    const contact = this.t().contact;
    const kinds = this.kindsOf(this.form.name());

    if (!kinds) return undefined;
    if (kinds.includes('required')) return contact.nameRequired;
    if (kinds.includes('minLength')) return contact.nameTooShort;

    return contact.nameTooLong;
  });

  readonly emailError = computed(() => {
    const contact = this.t().contact;
    const kinds = this.kindsOf(this.form.email());

    if (!kinds) return undefined;

    return kinds.includes('required')
      ? contact.emailRequired
      : contact.emailInvalid;
  });

  readonly messageError = computed(() => {
    const contact = this.t().contact;
    const kinds = this.kindsOf(this.form.message());

    if (!kinds) return undefined;

    return kinds.includes('required')
      ? contact.messageRequired
      : contact.messageTooShort;
  });

  /** Les erreurs d'un champ déjà visité, `undefined` s'il n'y a rien à dire. */
  private kindsOf(
    field: Pick<FieldState<unknown>, 'touched' | 'errors'>,
  ): string[] | undefined {
    const kinds = field.errors().map((error) => error.kind);
    return field.touched() && kinds.length ? kinds : undefined;
  }

  ngOnInit(): void {
    this.seoService.setPage({
      title: fromDictionary((dictionary) => dictionary.seo.contactTitle),
      description: fromDictionary(
        (dictionary) => dictionary.seo.contactDescription,
      ),
      path: '/contact',
    });
  }

  submit(): void {
    if (this.isSending()) return;

    // Robot détecté : on simule un succès sans rien envoyer.
    if (this.model().website) {
      this.status.set('sent');
      return;
    }

    if (this.form().invalid()) {
      this.form().markAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    this.status.set('sending');
    this.errorStatus.set(null);

    const { name, email, message } = this.model();

    this.http
      .post(FORMSPREE_ENDPOINT, {
        name,
        _replyto: email,
        email,
        _subject: this.format(this.t().contact.subject, { name }),
        message,
      })
      .subscribe({
        next: () => {
          this.status.set('sent');
          this.form().reset({ ...EMPTY });
          this.analyticsService.track('contact_sent');
          toast.success(this.t().toast.messageSent);
        },
        error: (error: HttpErrorResponse) => {
          this.status.set('error');
          this.errorStatus.set(error.status);
          toast.error(this.t().toast.messageFailed);
        },
      });
  }

  reset(): void {
    this.form().reset({ ...EMPTY });
    this.status.set('idle');
    this.errorStatus.set(null);
  }

  private focusFirstInvalidField(): void {
    const { name, email, message } = this.form;
    [name, email, message]
      .find((field) => field().invalid())?.()
      .focusBoundControl();
  }
}
