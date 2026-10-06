// `ngx-primer/internal`: building blocks that ngx-primer's own entry points share.
//
// NOT PUBLIC API. It is an entry point only so that other entry points can import it
// (`import { loadStyles } from 'ngx-primer/internal'`; relative imports across entry points
// break the package build). It has no docs page and no SemVer guarantee: anything here may
// change or disappear in any release. Apps must not import it.

export { PrStyleLoader, loadStyles } from './style-loader';
export { PrTextInputWrapperStyles } from './text-input-wrapper';
export { PrVisuallyHiddenStyles } from './visually-hidden/visually-hidden';
export { PrLiveRegion, PR_LIVE_REGION_DELAY_MS } from './live-region';
export { PrButtonStyles } from './button-styles';
export { PrButtonBase } from './button-base';
export type { PrButtonSize, PrButtonVariant } from './button-base';

// Space-separated id lists for ARIA attributes.
export { idList } from './id-list';

// The Form Control <-> Field contract (field.ts) and the Validation Message (input-validation.ts).
export {
  PR_FIELD,
  PR_FIELD_CONTEXT,
  PR_FIELD_GROUP,
  PrFieldHost,
  PrFieldState,
  providePrField,
  type PrField,
  type PrFieldContext,
  type PrFieldGroup,
  type PrFieldInputs,
  type PrFieldKind,
  type PrValidationStatus,
} from './field';
export { PrInputValidationStyles, PrValidationMessageBase } from './input-validation';

// Checkbox and Radio: the box both share (checkbox-shared.css).
export { PrCheckboxSharedStyles } from './checkbox-shared';

// CheckboxGroup and RadioGroup: the group and parts both share (checkbox-or-radio-group.ts).
export {
  PR_CHECKBOX_OR_RADIO_GROUP,
  PR_CHECKBOX_OR_RADIO_GROUP_CAPTION,
  PR_CHECKBOX_OR_RADIO_GROUP_LABEL,
  PR_CHECKBOX_OR_RADIO_GROUP_VALIDATION,
  PrCheckboxOrRadioGroupBase,
  PrCheckboxOrRadioGroupCaptionBase,
  PrCheckboxOrRadioGroupLabelBase,
  PrCheckboxOrRadioGroupStyles,
  PrCheckboxOrRadioGroupValidationBase,
  type PrCheckboxOrRadioGroupParts,
} from './checkbox-or-radio-group';
