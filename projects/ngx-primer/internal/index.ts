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

// The Form Control <-> field contract (form-field.ts) and the Validation Message styles.
export {
  PR_FORM_FIELD,
  PR_FORM_FIELD_CONTEXT,
  PrFormFieldState,
  type PrFormField,
  type PrFormFieldContext,
  type PrFormFieldInputs,
  type PrFormFieldKind,
  type PrFormValidationStatus,
} from './form-field';
export { PrInputValidationStyles } from './input-validation';

// Checkbox and Radio: the box both share (checkbox-shared.css).
export { PrCheckboxSharedStyles } from './checkbox-shared';
