import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, disabled, form } from '@angular/forms/signals';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrFormControl, PrFormControlCaption, PrFormControlLabel } from 'ngx-primer/form-control';
import { PrRadio } from 'ngx-primer/radio';

const colors = `
  <label><input type="radio" prRadio name="color" value="red" /> Red</label>
  <label><input type="radio" prRadio name="color" value="green" /> Green</label>
  <label><input type="radio" prRadio name="color" value="blue" /> Blue</label>
`;

describe('PrRadio', () => {
  it('keeps the native radio, its label, value, and name', async () => {
    await render(colors, { imports: [PrRadio] });

    const radio = screen.getByRole('radio', { name: 'Red' });
    expect(radio).toHaveAttribute('data-component', 'Radio');
    expect(radio).toHaveAttribute('name', 'color');
    expect(radio).toHaveAttribute('value', 'red');
    expect(radio).not.toBeChecked();
  });

  it('unchecks the other radios of its group when it is selected', async () => {
    const user = userEvent.setup();
    await render(colors, { imports: [PrRadio] });

    await user.click(screen.getByRole('radio', { name: 'Red' }));
    await user.click(screen.getByRole('radio', { name: 'Green' }));

    expect(screen.getByRole('radio', { name: 'Red' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Green' })).toBeChecked();
  });

  it('is selected with Space and moves the selection with the arrow keys', async () => {
    const user = userEvent.setup();
    await render(colors, { imports: [PrRadio] });

    await user.tab();
    expect(screen.getByRole('radio', { name: 'Red' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('radio', { name: 'Red' })).toBeChecked();

    await user.keyboard('{ArrowDown}');
    const green = screen.getByRole('radio', { name: 'Green' });
    expect(green).toHaveFocus();
    expect(green).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Red' })).not.toBeChecked();
  });

  it('never sets aria-checked: the native checked state is exposed already', async () => {
    const user = userEvent.setup();
    await render(colors, { imports: [PrRadio] });

    await user.click(screen.getByRole('radio', { name: 'Blue' }));

    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toHaveAttribute('aria-checked');
    }
  });

  it('cannot be selected while disabled', async () => {
    const user = userEvent.setup();
    await render(`<input type="radio" prRadio name="a" value="a" disabled aria-label="A" />`, {
      imports: [PrRadio],
    });
    const radio = screen.getByRole('radio', { name: 'A' });

    await user.click(radio);

    expect(radio).toBeDisabled();
    expect(radio).not.toBeChecked();
  });

  it('is required with the required attribute, without aria-required', async () => {
    await render(`<input type="radio" prRadio name="a" value="a" required aria-label="A" />`, {
      imports: [PrRadio],
    });

    const radio = screen.getByRole('radio', { name: 'A' });
    expect(radio).toBeRequired();
    // ARIA does not allow aria-required on a radio, only on its group.
    expect(radio).not.toHaveAttribute('aria-required');
  });

  it('adds its styles and the shared box styles to the document exactly once', async () => {
    await render(colors, { imports: [PrRadio] });

    const styles = Array.from(document.querySelectorAll('style'));
    const count = (rule: string) =>
      styles.filter((style) => style.textContent?.includes(rule)).length;
    expect(count('.pr-Checkbox-Input')).toBe(1);
    expect(count('.pr-Radio')).toBe(1);
    // The Radio's own rules come after the shared box, so they win at equal specificity.
    const shared = styles.findIndex((style) => style.textContent?.includes('.pr-Checkbox-Input'));
    const own = styles.findIndex((style) => style.textContent?.includes('.pr-Radio'));
    expect(own).toBeGreaterThan(shared);
  });

  // The three kinds of Angular forms bind native radios through Angular's own value accessors /
  // field binding: every radio of a group binds the same control or field. PrRadio adds none and
  // must not get in the way.
  describe('with Reactive Forms', () => {
    const template = `
      <label><input type="radio" prRadio value="red" [formControl]="color" /> Red</label>
      <label><input type="radio" prRadio value="green" [formControl]="color" /> Green</label>
    `;

    it('binds the selected value both ways through [formControl]', async () => {
      const user = userEvent.setup();
      const color = new FormControl('red');
      await render(template, {
        imports: [PrRadio, ReactiveFormsModule],
        componentProperties: { color },
      });
      expect(screen.getByRole('radio', { name: 'Red' })).toBeChecked();

      await user.click(screen.getByRole('radio', { name: 'Green' }));
      expect(color.value).toBe('green');
      expect(screen.getByRole('radio', { name: 'Red' })).not.toBeChecked();

      color.setValue('red');
      expect(screen.getByRole('radio', { name: 'Red' })).toBeChecked();
      expect(screen.getByRole('radio', { name: 'Green' })).not.toBeChecked();
    });

    it('binds the selected value through formControlName', async () => {
      const user = userEvent.setup();
      const settings = new FormGroup({ color: new FormControl('red') });
      await render(
        `<form [formGroup]="settings">
           <label><input type="radio" prRadio name="color" value="red" formControlName="color" /> Red</label>
           <label><input type="radio" prRadio name="color" value="green" formControlName="color" /> Green</label>
         </form>`,
        { imports: [PrRadio, ReactiveFormsModule], componentProperties: { settings } },
      );
      await user.click(screen.getByRole('radio', { name: 'Green' }));
      expect(settings.value).toEqual({ color: 'green' });
    });

    it('is disabled while the control is disabled', async () => {
      const color = new FormControl({ value: 'red', disabled: true });
      await render(template, {
        imports: [PrRadio, ReactiveFormsModule],
        componentProperties: { color },
      });
      for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();

      color.enable();
      for (const radio of screen.getAllByRole('radio')) expect(radio).toBeEnabled();
    });

    it('marks the control as touched when a radio loses focus', async () => {
      const user = userEvent.setup();
      const color = new FormControl<string | null>(null);
      await render(template, {
        imports: [PrRadio, ReactiveFormsModule],
        componentProperties: { color },
      });

      await user.click(screen.getByRole('radio', { name: 'Red' }));
      expect(color.touched).toBe(false);
      await user.tab();

      expect(color.touched).toBe(true);
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <label>
        <input type="radio" prRadio name="color" value="red" [(ngModel)]="color" [disabled]="locked" />
        Red
      </label>
      <label>
        <input type="radio" prRadio name="color" value="green" [(ngModel)]="color" [disabled]="locked" />
        Green
      </label>
      <p>Value: {{ color }}</p>
    `;

    it('binds the selected value both ways', async () => {
      const user = userEvent.setup();
      const { rerender } = await render(template, {
        imports: [PrRadio, FormsModule],
        componentProperties: { color: 'red', locked: false },
      });
      await vi.waitFor(() => expect(screen.getByRole('radio', { name: 'Red' })).toBeChecked());

      await user.click(screen.getByRole('radio', { name: 'Green' }));
      expect(await screen.findByText('Value: green')).toBeInTheDocument();

      await rerender({ componentProperties: { color: 'red' }, partialUpdate: true });
      await vi.waitFor(() => expect(screen.getByRole('radio', { name: 'Red' })).toBeChecked());
      expect(screen.getByRole('radio', { name: 'Green' })).not.toBeChecked();
    });

    it('is disabled while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [PrRadio, FormsModule],
        componentProperties: { color: 'red', locked: true },
      });
      const red = screen.getByRole('radio', { name: 'Red' });
      await vi.waitFor(() => expect(red).toBeDisabled());

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(red).toBeEnabled());
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [PrRadio, FormField],
      template: `
        <label><input type="radio" prRadio value="red" [formField]="settings.color" /> Red</label>
        <label
          ><input type="radio" prRadio value="green" [formField]="settings.color" /> Green</label
        >
        <p>Touched: {{ settings.color().touched() }}</p>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ color: 'red' });
      readonly locked = signal(false);
      readonly settings = form(this.model, (path) => {
        disabled(path.color, { when: () => this.locked() });
      });
    }

    it('binds the selected value both ways and names the group', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      const red = screen.getByRole<HTMLInputElement>('radio', { name: 'Red' });
      const green = screen.getByRole<HTMLInputElement>('radio', { name: 'Green' });
      expect(red).toBeChecked();
      expect(red.name).not.toBe('');
      expect(green.name).toBe(red.name);

      await user.click(green);
      expect(fixture.componentInstance.model()).toEqual({ color: 'green' });
      expect(red).not.toBeChecked();

      fixture.componentInstance.model.set({ color: 'red' });
      await fixture.whenStable();
      expect(red).toBeChecked();
      expect(green).not.toBeChecked();
    });

    it('is disabled while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      for (const radio of screen.getAllByRole('radio')) expect(radio).toBeEnabled();
    });

    it('marks the field as touched when a radio loses focus', async () => {
      const user = userEvent.setup();
      await render(SignalFormsHost);

      await user.click(screen.getByRole('radio', { name: 'Green' }));
      expect(screen.getByText('Touched: false')).toBeInTheDocument();
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });

  describe('in a Form Control', () => {
    const PARTS = [PrRadio, PrFormControl, PrFormControlLabel, PrFormControlCaption];

    it('gets the horizontal layout: Radio before label and Caption', async () => {
      const { container } = await render(
        `<pr-form-control>
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Public</label>
           <input type="radio" prRadio name="visibility" value="public" />
           <pr-form-control-caption>Anyone can see it</pr-form-control-caption>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const host = container.querySelector('pr-form-control');
      expect(host).toHaveClass('pr-FormControl-ControlHorizontalLayout');
      const radio = screen.getByRole('radio', { name: 'Public' });
      const label = screen.getByText('Public').closest('label');
      expect(
        radio.compareDocumentPosition(label as Node) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(radio.parentElement).toHaveClass('pr-FormControl-ControlChoiceInputs');
      expect(radio).toHaveAccessibleDescription('Anyone can see it');
    });

    it('is selected when its label is clicked', async () => {
      const user = userEvent.setup();
      await render(
        `<pr-form-control>
           <input type="radio" prRadio name="visibility" value="public" />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Public</label>
         </pr-form-control>`,
        { imports: PARTS },
      );

      await user.click(screen.getByText('Public'));

      expect(screen.getByRole('radio', { name: 'Public' })).toBeChecked();
    });

    it('never shows the required marker: only a group can be required', async () => {
      const visibility = new FormControl('', Validators.required);
      await render(
        `<pr-form-control>
           <input type="radio" prRadio value="public" required [formControl]="visibility" />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Public</label>
         </pr-form-control>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { visibility } },
      );

      const radio = screen.getByRole('radio', { name: 'Public' });
      expect(radio).toBeRequired();
      expect(screen.queryByText('*')).not.toBeInTheDocument();
    });
  });

  // The hook for a RadioGroup (ticket 17): it finds its radios, also inside Form Controls, with a
  // content query on PrRadio, and reads or sets their native state through ElementRef.
  it('can be found by a parent through a content query', async () => {
    @Component({
      selector: 'pr-test-radio-parent',
      template: `<ng-content />
        <p>Values: {{ values() }}</p>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class RadioParent {
      private readonly radios = contentChildren(PrRadio, { descendants: true, read: ElementRef });
      protected readonly values = computed(() =>
        this.radios()
          .map((radio) => (radio.nativeElement as HTMLInputElement).value)
          .join(','),
      );
    }

    await render(
      `<pr-test-radio-parent>
         <pr-form-control>
           <input type="radio" prRadio name="v" value="public" />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Public</label>
         </pr-form-control>
         <pr-form-control>
           <input type="radio" prRadio name="v" value="private" />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Private</label>
         </pr-form-control>
       </pr-test-radio-parent>`,
      { imports: [RadioParent, PrRadio, PrFormControl, PrFormControlLabel] },
    );

    expect(screen.getByText('Values: public,private')).toBeInTheDocument();
  });
});
