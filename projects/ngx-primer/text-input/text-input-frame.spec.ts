import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrIconButton } from 'ngx-primer/icon-button';
import { CheckIcon, SearchIcon, XIcon } from 'ngx-primer/octicons';
import { PrTextInput, PrTextInputFrame } from 'ngx-primer/text-input';

const FRAME = [PrTextInputFrame, PrTextInput];
const ICONS = { SearchIcon, CheckIcon, XIcon };

/** The `<pr-text-input>` around the textbox named `name`. */
function frameOf(name: string): HTMLElement {
  const frame = screen.getByRole('textbox', { name }).closest('pr-text-input');
  if (!(frame instanceof HTMLElement)) throw new Error(`no frame around "${name}"`);
  return frame;
}

describe('PrTextInputFrame', () => {
  it('takes the look of the field, and the input inside becomes unstyled', async () => {
    await render(
      `<pr-text-input><input prTextInput aria-label="Name" /></pr-text-input>
       <input prTextInput aria-label="Bare" />`,
      { imports: FRAME },
    );

    const frame = frameOf('Name');
    expect(frame).toHaveClass('pr-TextInputBaseWrapper', 'pr-TextInputWrapper');
    expect(frame).toHaveAttribute('data-component', 'TextInput');

    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveClass('pr-UnstyledTextInput');
    expect(input).not.toHaveClass('pr-TextInputBaseWrapper');
    expect(input).not.toHaveClass('pr-TextInputWrapper');
    expect(input).toHaveAttribute('data-component', 'input');
    expect(input).not.toHaveAttribute('data-no-leading-visual');
    expect(input).not.toHaveAttribute('data-no-trailing-visual');
    expect(input).not.toHaveAttribute('data-no-trailing-action');

    const bare = screen.getByRole('textbox', { name: 'Bare' });
    expect(bare).toHaveClass('pr-TextInputBaseWrapper', 'pr-TextInputWrapper');
    expect(bare).not.toHaveClass('pr-UnstyledTextInput');
    expect(bare).toHaveAttribute('data-component', 'TextInput');
  });

  it('focuses the input when the frame is clicked', async () => {
    const user = userEvent.setup();
    await render(
      `<pr-text-input [leadingVisual]="SearchIcon"><input prTextInput aria-label="Search" /></pr-text-input>`,
      { imports: FRAME, componentProperties: ICONS },
    );
    const input = screen.getByRole('textbox', { name: 'Search' });
    const frame = frameOf('Search');

    await user.click(frame);
    expect(input).toHaveFocus();

    input.blur();
    const visual = frame.querySelector('[data-component="TextInput.LeadingVisual"]');
    if (!(visual instanceof HTMLElement)) throw new Error('no Leading Visual');
    await user.click(visual);
    expect(input).toHaveFocus();
  });

  describe('visuals', () => {
    it('renders the Leading Visual and the Trailing Visual as decorative Octicons', async () => {
      await render(
        `<pr-text-input [leadingVisual]="SearchIcon" [trailingVisual]="CheckIcon">
           <input prTextInput aria-label="Search" />
         </pr-text-input>`,
        { imports: FRAME, componentProperties: ICONS },
      );
      const frame = frameOf('Search');

      const leading = frame.querySelector('[data-component="TextInput.LeadingVisual"]');
      const trailing = frame.querySelector('[data-component="TextInput.TrailingVisual"]');
      expect(leading).toHaveAttribute('aria-hidden', 'true');
      expect(leading?.querySelector('svg.octicon-search')).toHaveAttribute('aria-hidden', 'true');
      expect(trailing).toHaveAttribute('aria-hidden', 'true');
      expect(trailing?.querySelector('svg.octicon-check')).toHaveAttribute('aria-hidden', 'true');

      // Leading Visual, input, Trailing Visual, in this order.
      const input = screen.getByRole('textbox', { name: 'Search' });
      expect(Array.from(frame.children)).toEqual([leading, input, trailing]);

      expect(frame).toHaveAttribute('data-leading-visual', 'true');
      expect(frame).toHaveAttribute('data-trailing-visual', 'true');
      expect(frame).not.toHaveAttribute('data-no-leading-visual');
      expect(frame).not.toHaveAttribute('data-no-trailing-visual');
      expect(input).toHaveAccessibleName('Search');
      expect(input).not.toHaveAccessibleDescription();
    });

    it('marks the sides without a visual', async () => {
      const { rerender } = await render(
        `<pr-text-input [leadingVisual]="leading"><input prTextInput aria-label="Name" /></pr-text-input>`,
        {
          imports: FRAME,
          componentProperties: { leading: undefined as typeof SearchIcon | undefined },
        },
      );
      const frame = frameOf('Name');
      expect(frame).toHaveAttribute('data-no-leading-visual', 'true');
      expect(frame).toHaveAttribute('data-no-trailing-visual', 'true');
      expect(frame).toHaveAttribute('data-no-trailing-action', 'true');
      expect(frame.querySelector('[data-component^="TextInput."]')).toBeNull();

      await rerender({ componentProperties: { leading: SearchIcon } });
      expect(frame).toHaveAttribute('data-leading-visual', 'true');
      expect(frame).not.toHaveAttribute('data-no-leading-visual');
    });
  });

  describe('Trailing Action', () => {
    const template = `
      <pr-text-input [leadingVisual]="SearchIcon">
        <input prTextInput aria-label="Search" [formControl]="query" />
        <button prIconButton type="button" variant="invisible" size="small" [icon]="XIcon"
          aria-label="Clear search" (click)="query.setValue('')"></button>
      </pr-text-input>
    `;

    async function renderSearch() {
      const query = new FormControl('primer');
      await render(template, {
        imports: [...FRAME, PrIconButton, ReactiveFormsModule],
        componentProperties: { ...ICONS, query },
      });
      return { query, input: screen.getByRole('textbox', { name: 'Search' }) };
    }

    it('is a named button after the input, wrapped like Primer React', async () => {
      await renderSearch();
      const frame = frameOf('Search');
      const action = screen.getByRole('button', { name: 'Clear search' });

      const wrapper = action.parentElement;
      expect(wrapper).toHaveAttribute('data-component', 'TextInput.Action');
      expect(wrapper).toHaveClass('pr-TextInputInnerAction-TextInputAction');
      expect(wrapper?.parentElement).toBe(frame);
      expect(frame.lastElementChild).toBe(wrapper);
      expect(action.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      expect(frame).toHaveAttribute('data-trailing-action', 'true');
      expect(frame).not.toHaveAttribute('data-no-trailing-action');
    });

    it('is reached with Tab after the input and works with the keyboard', async () => {
      const user = userEvent.setup();
      const { query, input } = await renderSearch();

      await user.tab();
      expect(input).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: 'Clear search' })).toHaveFocus();

      await user.keyboard('{Enter}');
      expect(query.value).toBe('');
      expect(input).toHaveValue('');

      query.setValue('octicons');
      screen.getByRole('button', { name: 'Clear search' }).focus();
      await user.keyboard(' ');
      expect(query.value).toBe('');
    });

    it('shows the focus state of the frame only while the input has focus', async () => {
      const user = userEvent.setup();
      const { input } = await renderSearch();
      const frame = frameOf('Search');
      expect(frame).not.toHaveAttribute('data-focused');

      await user.tab();
      expect(input).toHaveFocus();
      expect(frame).toHaveAttribute('data-focused', 'true');

      await user.tab();
      expect(frame).not.toHaveAttribute('data-focused');

      await user.tab();
      expect(frame).not.toHaveAttribute('data-focused');
    });
  });

  describe('state of the input', () => {
    it.each(['small', 'medium', 'large'])('shows the %s Size', async (size) => {
      await render(
        `<pr-text-input><input prTextInput [size]="size" aria-label="Name" /></pr-text-input>`,
        { imports: FRAME, componentProperties: { size } },
      );

      expect(frameOf('Name')).toHaveAttribute('data-size', size);
      expect(screen.getByRole('textbox', { name: 'Name' })).not.toHaveAttribute('data-size');
    });

    it.each(['block', 'contrast', 'monospace'])('shows %s', async (name) => {
      const { rerender } = await render(
        `<pr-text-input><input prTextInput [${name}]="on" aria-label="Name" /></pr-text-input>`,
        { imports: FRAME, componentProperties: { on: true } },
      );
      const frame = frameOf('Name');
      expect(frame).toHaveAttribute(`data-${name}`, 'true');
      expect(screen.getByRole('textbox', { name: 'Name' })).not.toHaveAttribute(`data-${name}`);

      await rerender({ componentProperties: { on: false } });
      expect(frame).not.toHaveAttribute(`data-${name}`);
    });

    it('shows the validation status, and the input stays invalid', async () => {
      const { rerender } = await render(
        `<pr-text-input><input prTextInput [validationStatus]="status" aria-label="Name" /></pr-text-input>`,
        {
          imports: FRAME,
          componentProperties: { status: 'error' as 'error' | 'success' | undefined },
        },
      );
      const frame = frameOf('Name');
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(frame).toHaveAttribute('data-validation', 'error');
      expect(input).not.toHaveAttribute('data-validation');
      expect(input).toHaveAttribute('aria-invalid', 'true');

      await rerender({ componentProperties: { status: 'success' } });
      expect(frame).toHaveAttribute('data-validation', 'success');
      expect(input).not.toHaveAttribute('aria-invalid');

      await rerender({ componentProperties: { status: undefined } });
      expect(frame).not.toHaveAttribute('data-validation');
    });

    it('shows the disabled state of the attribute', async () => {
      const { rerender } = await render(
        `<pr-text-input><input prTextInput [disabled]="busy" aria-label="Name" /></pr-text-input>`,
        { imports: FRAME, componentProperties: { busy: true } },
      );
      const frame = frameOf('Name');
      expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
      expect(frame).toHaveAttribute('data-disabled', 'true');

      await rerender({ componentProperties: { busy: false } });
      expect(frame).not.toHaveAttribute('data-disabled');
    });

    it('shows the disabled state of a Reactive Forms control', async () => {
      const name = new FormControl({ value: 'Mona', disabled: true });
      const { fixture } = await render(
        `<pr-text-input><input prTextInput [formControl]="name" aria-label="Name" /></pr-text-input>`,
        { imports: [...FRAME, ReactiveFormsModule], componentProperties: { name } },
      );
      const frame = frameOf('Name');
      expect(frame).toHaveAttribute('data-disabled', 'true');

      name.enable();
      await fixture.whenStable();
      expect(screen.getByRole('textbox', { name: 'Name' })).toBeEnabled();
      expect(frame).not.toHaveAttribute('data-disabled');
    });
  });

  describe('inside a Form Control', () => {
    const PARTS = [
      ...FRAME,
      PrFormControl,
      PrFormControlLabel,
      PrFormControlCaption,
      PrFormControlValidation,
      ReactiveFormsModule,
    ];

    it('wires label, Caption, Validation Message, and required state to the framed input', async () => {
      const user = userEvent.setup();
      const query = new FormControl('', Validators.required);
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Search</label>
           <pr-text-input [leadingVisual]="SearchIcon">
             <input prTextInput [formControl]="query" />
           </pr-text-input>
           <pr-form-control-caption>Repositories and issues</pr-form-control-caption>
           <pr-form-control-validation variant="error">Enter a search term</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS, componentProperties: { ...ICONS, query } },
      );

      const input = screen.getByRole('textbox', { name: /^Search/ });
      expect(input.id).toMatch(/^pr-form-control-\d+$/);
      expect(screen.getByText('Search').closest('label')).toHaveAttribute('for', input.id);
      expect(input).toHaveAccessibleName(/^Search\s*\*$/);
      expect(input).toHaveAccessibleDescription('Enter a search term Repositories and issues');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('aria-required', 'true');
      expect(input.closest('pr-text-input')).toHaveAttribute('data-validation', 'error');

      await user.click(screen.getByText('Search'));
      expect(input).toHaveFocus();
    });
  });

  it('adds the frame styles to the document exactly once', async () => {
    await render(
      `<pr-text-input><input prTextInput aria-label="First" /></pr-text-input>
       <pr-text-input><input prTextInput aria-label="Second" /></pr-text-input>`,
      { imports: FRAME },
    );

    const styles = (rule: string) =>
      Array.from(document.querySelectorAll('style')).filter((style) =>
        style.textContent?.includes(rule),
      );
    expect(styles('.pr-UnstyledTextInput')).toHaveLength(1);
    expect(styles('.pr-TextInputBaseWrapper')).toHaveLength(1);
  });
});
