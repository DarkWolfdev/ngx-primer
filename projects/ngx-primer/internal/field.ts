import {
  type AfterContentChecked,
  computed,
  DestroyRef,
  Directive,
  HostAttributeToken,
  inject,
  Injectable,
  InjectionToken,
  type Provider,
  type Signal,
  signal,
} from '@angular/core';
import { type AbstractControl, NgControl, Validators } from '@angular/forms';
import type { Subscription } from 'rxjs';
import { idList } from './id-list';

// The contract between a Form Control (`<pr-form-control>`) and its Field (`<input prTextInput>`,
// `<textarea prTextarea>`, `<input type="checkbox" prCheckbox>`, …). It works in both directions
// through DI, so neither side writes into the other's DOM:
//
// - The Field provides PR_FIELD. The Form Control finds it with
//   `contentChild(PR_FIELD, { descendants: true })` (also inside a `<pr-text-input>` Frame) and
//   reads its id, its required and disabled state, and its kind.
// - The Form Control provides PR_FIELD_CONTEXT. The Field injects it (optional: a Field works
//   without a Form Control) and binds the id, `aria-describedby`, and the validation state on its
//   own host element.
// - A CheckboxGroup or RadioGroup provides PR_FIELD_GROUP. Its Fields inject it (optional) and
//   are disabled with the group; a Checkbox is marked invalid with the group.
//
// `PrFieldState` implements the Field's side once, for every form Directive, and `PrFieldHost`
// binds what all Fields share on the host element.

/**
 * What a Field is, as far as its Form Control cares: `text` Fields (TextInput, Textarea, Select)
 * get the vertical layout, `checkbox` and `radio` the horizontal one (input before label, no
 * Validation Message, as in Primer React). A `radio` never shows the required marker: a single
 * radio cannot be required, only its group.
 */
export type PrFieldKind = 'text' | 'checkbox' | 'radio';

/**
 * The validation state of a Field, or the variant of a Validation Message. Matches
 * `validationStatus` on Primer React's form Components and `variant` on its Validation Messages.
 */
export type PrValidationStatus = 'error' | 'success';

/** A Field as its Form Control sees it. Provided by every form Directive as PR_FIELD. */
export interface PrField {
  readonly kind: PrFieldKind;
  /** The Field's id: the app's own `id`, else the one its Form Control gives it. */
  readonly id: Signal<string | null>;
  /** From the `required` attribute or binding, a required validator, or Signal Forms' `required()`. */
  readonly required: Signal<boolean>;
  /**
   * From the `disabled` attribute or binding, a disabled form control, Signal Forms' `disabled()`,
   * or a disabled CheckboxGroup or RadioGroup around the Field.
   */
  readonly disabled: Signal<boolean>;
  /** The Field's own validation status, else its Form Control's, else (choice inputs) its group's. */
  readonly validationStatus: Signal<PrValidationStatus | undefined>;
}

/** The Field of a Form Control. Each form Directive provides it with `providePrField()`. */
export const PR_FIELD = new InjectionToken<PrField>('PR_FIELD');

/** What a Field gets from the Form Control around it. Provided by the Form Control. */
export interface PrFieldContext {
  /** The id the Field takes unless it has its own. */
  readonly id: Signal<string>;
  /** Ids of the Validation Message and the Caption, in that order, or `null` for none. */
  readonly describedBy: Signal<string | null>;
  /** The variant of the Form Control's Validation Message while one is shown. */
  readonly validationStatus: Signal<PrValidationStatus | undefined>;
}

/** The Form Control around a Field, if any. */
export const PR_FIELD_CONTEXT = new InjectionToken<PrFieldContext>('PR_FIELD_CONTEXT');

/** What a Field gets from the CheckboxGroup or RadioGroup around it. Provided by the group. */
export interface PrFieldGroup {
  /** The group is disabled, so each of its Fields is too. */
  readonly disabled: Signal<boolean>;
  /** The variant of the group's Validation Message while one is shown. */
  readonly validationStatus: Signal<PrValidationStatus | undefined>;
}

/** The CheckboxGroup or RadioGroup around a Field, if any. */
export const PR_FIELD_GROUP = new InjectionToken<PrFieldGroup>('PR_FIELD_GROUP');

/** The inputs a form Directive declares and hands to `PrFieldState`. */
export interface PrFieldInputs {
  /** `input<string>()` named `id`. */
  readonly id: Signal<string | undefined>;
  /** `input(false, { transform: booleanAttribute })` named `required`. */
  readonly required: Signal<boolean>;
  /** `input(false, { transform: booleanAttribute })` named `disabled`. */
  readonly disabled: Signal<boolean>;
  /** The Directive's own `validationStatus` input, if it has one. It wins over the Form Control's. */
  readonly validationStatus?: Signal<PrValidationStatus | undefined>;
  /**
   * `input<string | undefined>(undefined, { alias: 'aria-describedby' })` named `ariaDescribedby`:
   * the app's own ids, static or bound with `[aria-describedby]`. Without it, the static
   * attribute is read once.
   */
  readonly ariaDescribedby?: Signal<string | undefined>;
}

/**
 * Provides a form Directive's `PrFieldState`, also as PR_FIELD for the Form Control. Use it with
 * `PrFieldHost` and `connect()`:
 *
 * ```ts
 * @Directive({
 *   selector: 'textarea[prTextarea]',
 *   providers: [providePrField()],
 *   hostDirectives: [PrFieldHost],
 *   host: {
 *     '[attr.aria-invalid]': 'field.ariaInvalid()',
 *     '[attr.data-validation]': 'field.validationStatus() ?? null',
 *   },
 * })
 * export class PrTextarea {
 *   readonly id = input<string>();
 *   readonly required = input(false, { transform: booleanAttribute });
 *   readonly disabled = input(false, { transform: booleanAttribute });
 *   readonly validationStatus = input<PrValidationStatus>();
 *   protected readonly field = inject(PrFieldState).connect('text', this);
 * }
 * ```
 *
 * Why the inputs: a Directive input named `required` or `disabled` receives the attribute, a
 * template binding (`[disabled]="busy"`, also next to `ngModel`), and Signal Forms' field state
 * (`[formField]` writes `required` and `disabled` into same-named inputs). An input shadows the
 * DOM property, so `PrFieldHost` binds `[required]` and `[disabled]` back onto the element.
 *
 * The state is a `protected` member of the Directive, so it stays out of the Directive's public
 * API (and its `.d.ts`); others reach it through PR_FIELD.
 */
export function providePrField(): Provider[] {
  return [PrFieldState, { provide: PR_FIELD, useExisting: PrFieldState }];
}

/**
 * The Field's side of the Form Control contract, shared by every form Directive. Provided on the
 * Directive's element by `providePrField()`; the Directive injects it and calls `connect()` with
 * its kind and inputs in a field initializer.
 *
 * Reactive and Template-driven Forms keep their state in an `AbstractControl` whose getters are
 * not signals, so the state listens to the control's `events`. The control exists only after the
 * forms directive's `ngOnChanges`, and `[formControl]` can swap it, hence `check()`, which
 * `PrFieldHost` calls after every content check.
 */
@Injectable()
export class PrFieldState implements PrField {
  /** The Form Control around the Field, if any. */
  private readonly context = inject(PR_FIELD_CONTEXT, { optional: true });
  /** The CheckboxGroup or RadioGroup around the Field, if any. */
  private readonly group = inject(PR_FIELD_GROUP, { optional: true });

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

  private connectedKind: PrFieldKind | undefined;
  private connectedInputs: PrFieldInputs | undefined;

  readonly id = computed(() => this.inputs.id() ?? this.context?.id() ?? null);
  readonly required = computed(() => this.inputs.required() || this.controlRequired());
  readonly disabled = computed(
    () => this.inputs.disabled() || this.controlDisabled() || (this.group?.disabled() ?? false),
  );
  /** The `required` input, bound back onto the element by `PrFieldHost`. */
  readonly requiredInput = computed(() => this.inputs.required());

  /**
   * The Directive's own validation status, else the Form Control's. Checkboxes and Radios also
   * take the status of their CheckboxGroup or RadioGroup; a text Field inside a group does not:
   * the group validates its choices, not every Field in it. Bind it as `data-validation`.
   */
  readonly validationStatus = computed<PrValidationStatus | undefined>(
    () =>
      this.inputs.validationStatus?.() ??
      this.context?.validationStatus() ??
      (this.kind === 'text' ? undefined : this.group?.validationStatus()),
  );
  /** `aria-describedby`: the Form Control's Validation Message and Caption, then the app's own ids. */
  readonly describedBy = computed(() =>
    idList(
      this.context?.describedBy(),
      this.inputs.ariaDescribedby ? this.inputs.ariaDescribedby() : this.ownDescribedBy,
    ),
  );
  /**
   * `aria-invalid`: `true` on error, otherwise the app's own static attribute, if any (read once:
   * bind `validationStatus` instead of `[attr.aria-invalid]`).
   */
  readonly ariaInvalid = computed(() =>
    this.validationStatus() === 'error' ? 'true' : this.ownAriaInvalid,
  );
  /**
   * `aria-required`: `true` while the Field is required (a required validator does not set the
   * native attribute), otherwise the app's own static attribute (read once: bind `required`
   * instead of `[attr.aria-required]`). Never on a radio, where ARIA does not allow it.
   */
  readonly ariaRequired = computed(() =>
    this.kind !== 'radio' && this.required() ? 'true' : this.ownAriaRequired,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  get kind(): PrFieldKind {
    if (!this.connectedKind) throw new Error('PrFieldState: call connect() first.');
    return this.connectedKind;
  }

  private get inputs(): PrFieldInputs {
    if (!this.connectedInputs) throw new Error('PrFieldState: call connect() first.');
    return this.connectedInputs;
  }

  /** Hands the Directive's kind and inputs to the state. Call it once, in a field initializer. */
  connect(kind: PrFieldKind, inputs: PrFieldInputs): this {
    this.connectedKind = kind;
    this.connectedInputs = inputs;
    return this;
  }

  /** Follows the `AbstractControl` of a Reactive or Template-driven Forms binding. */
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

/**
 * The host bindings every form Directive shares, as a host directive next to `providePrField()`:
 * the id, `aria-describedby`, `aria-required`, and the native `required` and `disabled`
 * properties. `[disabled]` binds the derived state, which also covers a disabled Reactive Forms
 * control: binding only the input would re-enable the element the forms API just disabled.
 * `[required]` binds the input only: a required validator must not turn on native constraint
 * validation (`aria-required` covers it). It also calls `PrFieldState.check()` after every
 * content check, so the state follows a Reactive or Template-driven Forms control.
 *
 * `aria-invalid` and `data-validation` differ per Field, so each Directive binds them itself.
 */
@Directive({
  // Never matched in a template (no app imports it): the selector only tells Angular's type
  // checker which elements the host bindings below apply to.
  selector: 'input[prFieldHost], textarea[prFieldHost], select[prFieldHost]',
  host: {
    '[attr.id]': 'field.id()',
    '[attr.aria-describedby]': 'field.describedBy()',
    '[attr.aria-required]': 'field.ariaRequired()',
    '[required]': 'field.requiredInput()',
    '[disabled]': 'field.disabled()',
  },
})
export class PrFieldHost implements AfterContentChecked {
  protected readonly field = inject(PrFieldState);

  ngAfterContentChecked(): void {
    this.field.check();
  }
}
