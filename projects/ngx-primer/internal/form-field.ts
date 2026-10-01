import {
  computed,
  DestroyRef,
  HostAttributeToken,
  inject,
  InjectionToken,
  type Signal,
  signal,
} from '@angular/core';
import { type AbstractControl, NgControl, Validators } from '@angular/forms';
import type { Subscription } from 'rxjs';

// The contract between a Form Control (`<pr-form-control>`) and its field (`<input prTextInput>`,
// `<textarea prTextarea>`, `<input type="checkbox" prCheckbox>`, …). It works in both directions
// through DI, so neither side writes into the other's DOM:
//
// - The field provides PR_FORM_FIELD. The Form Control finds it with
//   `contentChild(PR_FORM_FIELD, { descendants: true })` (also inside a `<pr-text-input>` frame)
//   and reads its id, its required and disabled state, and its kind.
// - The Form Control provides PR_FORM_FIELD_CONTEXT. The field injects it (optional: a field
//   works without a Form Control) and binds the id, `aria-describedby`, and the validation
//   state on its own host element.
// - A CheckboxGroup or RadioGroup provides PR_FORM_FIELD_GROUP. Its fields inject it (optional)
//   and are disabled with the group; a checkbox is marked invalid with the group.
//
// `PrFormFieldState` implements the field's side once, for every form directive.

/**
 * What a field is, as far as its Form Control cares: `text` fields (TextInput, Textarea, Select)
 * get the vertical layout, `checkbox` and `radio` the horizontal one (input before label, no
 * Validation Message, as in Primer React). A `radio` never shows the required marker: a single
 * radio cannot be required, only its group.
 */
export type PrFormFieldKind = 'text' | 'checkbox' | 'radio';

/** The validation state of a field or a Validation Message. */
export type PrFormValidationStatus = 'error' | 'success';

/** A field as its Form Control sees it. Provided by every form directive as PR_FORM_FIELD. */
export interface PrFormField {
  readonly kind: PrFormFieldKind;
  /** The field's id: the app's own `id`, else the one its Form Control gives it. */
  readonly id: Signal<string | null>;
  /** From the `required` attribute or binding, a required validator, or Signal Forms' `required()`. */
  readonly required: Signal<boolean>;
  /**
   * From the `disabled` attribute or binding, a disabled form control, Signal Forms' `disabled()`,
   * or a disabled CheckboxGroup or RadioGroup around the field.
   */
  readonly disabled: Signal<boolean>;
}

/** The field of a Form Control. Each form directive provides it, see `PrFormFieldState`. */
export const PR_FORM_FIELD = new InjectionToken<PrFormField>('PR_FORM_FIELD');

/** What a field gets from the Form Control around it. Provided by the Form Control. */
export interface PrFormFieldContext {
  /** The id the field takes unless it has its own. */
  readonly id: Signal<string>;
  /** Ids of the Validation Message and the Caption, in that order, or `null` for none. */
  readonly describedBy: Signal<string | null>;
  /** The variant of the Form Control's Validation Message while one is shown. */
  readonly validationStatus: Signal<PrFormValidationStatus | undefined>;
}

/** The Form Control around a field, if any. */
export const PR_FORM_FIELD_CONTEXT = new InjectionToken<PrFormFieldContext>(
  'PR_FORM_FIELD_CONTEXT',
);

/** What a field gets from the CheckboxGroup or RadioGroup around it. Provided by the group. */
export interface PrFormFieldGroup {
  /** The group is disabled, so each of its fields is too. */
  readonly disabled: Signal<boolean>;
  /** The variant of the group's Validation Message while one is shown. */
  readonly validationStatus: Signal<PrFormValidationStatus | undefined>;
}

/** The CheckboxGroup or RadioGroup around a field, if any. */
export const PR_FORM_FIELD_GROUP = new InjectionToken<PrFormFieldGroup>('PR_FORM_FIELD_GROUP');

/** The inputs a form directive declares and hands to `PrFormFieldState`. */
export interface PrFormFieldInputs {
  /** `input<string>()` named `id`. */
  readonly id: Signal<string | undefined>;
  /** `input(false, { transform: booleanAttribute })` named `required`. */
  readonly required: Signal<boolean>;
  /** `input(false, { transform: booleanAttribute })` named `disabled`. */
  readonly disabled: Signal<boolean>;
  /** The directive's own `validationStatus` input, if it has one. It wins over the Form Control's. */
  readonly validationStatus?: Signal<PrFormValidationStatus | undefined>;
}

/**
 * The field's side of the Form Control contract, shared by every form directive. Create it in a
 * field initializer (it needs an injection context), provide it as PR_FORM_FIELD, bind its
 * signals on the host, and call `check()` from `ngAfterContentChecked`:
 *
 * ```ts
 * @Directive({
 *   selector: 'textarea[prTextarea]',
 *   providers: [{ provide: PR_FORM_FIELD, useFactory: () => inject(PrTextarea).prFormField }],
 *   host: {
 *     '[attr.id]': 'prFormField.id()',
 *     '[attr.aria-describedby]': 'prFormField.describedBy()',
 *     '[attr.aria-invalid]': 'prFormField.ariaInvalid()',
 *     '[attr.aria-required]': 'prFormField.ariaRequired()',
 *     '[attr.data-validation]': 'prFormField.validationStatus() ?? null',
 *     '[required]': 'required()',
 *     '[disabled]': 'prFormField.disabled()',
 *   },
 * })
 * export class PrTextarea implements AfterContentChecked {
 *   readonly id = input<string>();
 *   readonly required = input(false, { transform: booleanAttribute });
 *   readonly disabled = input(false, { transform: booleanAttribute });
 *   readonly validationStatus = input<PrTextareaValidationStatus>();
 *   readonly prFormField = new PrFormFieldState('text', this);
 *   ngAfterContentChecked() { this.prFormField.check(); }
 * }
 * ```
 *
 * Why the inputs: a directive input named `required` or `disabled` receives the attribute, a
 * template binding (`[disabled]="busy"`, also next to `ngModel`), and Signal Forms' field state
 * (`[formField]` writes `required` and `disabled` into same-named inputs). An input shadows the
 * DOM property, so the directive binds `[required]` and `[disabled]` back onto the element.
 * `[disabled]` binds the derived state, which also covers a disabled Reactive Forms control:
 * binding only the input would re-enable the element that the forms API just disabled.
 *
 * Reactive and Template-driven Forms keep their state in an `AbstractControl` whose getters are
 * not signals, so the state listens to the control's `events`. The control exists only after the
 * forms directive's `ngOnChanges`, and `[formControl]` can swap it, hence `check()`.
 */
export class PrFormFieldState implements PrFormField {
  /** The Form Control around the field, if any. */
  readonly context = inject(PR_FORM_FIELD_CONTEXT, { optional: true });
  /** The CheckboxGroup or RadioGroup around the field, if any. */
  readonly group = inject(PR_FORM_FIELD_GROUP, { optional: true });

  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly ownDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });
  private readonly ownAriaInvalid = inject(new HostAttributeToken('aria-invalid'), {
    optional: true,
  });
  private readonly ownAriaRequired = inject(new HostAttributeToken('aria-required'), {
    optional: true,
  });

  /** Bumped by every event of the bound `AbstractControl` (Reactive and Template-driven Forms). */
  private readonly controlVersion = signal(0);
  private observedControl: AbstractControl | null | undefined;
  private subscription: Subscription | undefined;

  readonly id: Signal<string | null>;
  readonly required: Signal<boolean>;
  readonly disabled: Signal<boolean>;

  /**
   * The directive's own validation status, else the Form Control's, else the CheckboxGroup's or
   * RadioGroup's. Bind it as `data-validation`.
   */
  readonly validationStatus: Signal<PrFormValidationStatus | undefined>;
  /** `aria-describedby`: the Form Control's Validation Message and Caption, then the app's own ids. */
  readonly describedBy: Signal<string | null>;
  /** `aria-invalid`: `true` on error, otherwise the app's own attribute, if any. */
  readonly ariaInvalid: Signal<string | null>;
  /**
   * `aria-required`: `true` while the field is required (a required validator does not set the
   * native attribute), otherwise the app's own attribute. Never on a radio, where ARIA does not
   * allow it.
   */
  readonly ariaRequired: Signal<string | null>;

  constructor(
    readonly kind: PrFormFieldKind,
    inputs: PrFormFieldInputs,
  ) {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());

    const { context, group } = this;
    this.id = computed(() => inputs.id() ?? context?.id() ?? null);
    this.required = computed(() => inputs.required() || this.controlRequired());
    this.disabled = computed(
      () => inputs.disabled() || this.controlDisabled() || (group?.disabled() ?? false),
    );
    this.validationStatus = computed(
      () => inputs.validationStatus?.() ?? context?.validationStatus() ?? group?.validationStatus(),
    );
    this.describedBy = computed(
      () => [context?.describedBy(), this.ownDescribedBy].filter(Boolean).join(' ') || null,
    );
    this.ariaInvalid = computed(() =>
      this.validationStatus() === 'error' ? 'true' : this.ownAriaInvalid,
    );
    this.ariaRequired = computed(() =>
      kind !== 'radio' && this.required() ? 'true' : this.ownAriaRequired,
    );
  }

  /**
   * Follows the `AbstractControl` of a Reactive or Template-driven Forms binding. Call it from the
   * directive's `ngAfterContentChecked`.
   */
  check(): void {
    const control = this.ngControl?.control;
    if (control === this.observedControl) return;
    this.observedControl = control;
    this.subscription?.unsubscribe();
    // Signal Forms' NgControl is its own control and has no `events`: its getters are signals.
    this.subscription = (control as Partial<AbstractControl> | null | undefined)?.events?.subscribe(
      () => this.controlVersion.update((version) => version + 1),
    );
    this.controlVersion.update((version) => version + 1);
  }

  private controlRequired(): boolean {
    this.controlVersion();
    const control = this.ngControl?.control;
    if (!control) return false;
    return (
      control.hasValidator(Validators.required) ||
      (this.kind === 'checkbox' && control.hasValidator(Validators.requiredTrue))
    );
  }

  private controlDisabled(): boolean {
    this.controlVersion();
    return this.ngControl?.disabled ?? false;
  }
}
