import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrButton } from 'ngx-primer/button';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<button prButton>Default</button>`;
@Component({
  selector: 'app-button-default-example',
  imports: [PrButton],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonDefaultExample {}

const primaryTemplate = `<button prButton variant="primary">Primary</button>`;
@Component({
  selector: 'app-button-primary-example',
  imports: [PrButton],
  template: primaryTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonPrimaryExample {}

const dangerTemplate = `<button prButton variant="danger">Danger</button>`;
@Component({
  selector: 'app-button-danger-example',
  imports: [PrButton],
  template: dangerTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonDangerExample {}

const invisibleTemplate = `<button prButton variant="invisible">Invisible</button>`;
@Component({
  selector: 'app-button-invisible-example',
  imports: [PrButton],
  template: invisibleTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonInvisibleExample {}

const linkTemplate = `<button prButton variant="link">Link</button>`;
@Component({
  selector: 'app-button-link-example',
  imports: [PrButton],
  template: linkTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLinkExample {}

const smallTemplate = `<button prButton size="small">Small</button>`;
@Component({
  selector: 'app-button-small-example',
  imports: [PrButton],
  template: smallTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonSmallExample {}

const mediumTemplate = `<button prButton size="medium">Medium</button>`;
@Component({
  selector: 'app-button-medium-example',
  imports: [PrButton],
  template: mediumTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonMediumExample {}

const largeTemplate = `<button prButton size="large">Large</button>`;
@Component({
  selector: 'app-button-large-example',
  imports: [PrButton],
  template: largeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonLargeExample {}

export const docs: ComponentDocs = {
  slug: 'button',
  title: 'Button',
  examples: [
    { id: 'default', title: 'Default', component: ButtonDefaultExample, code: defaultTemplate },
    { id: 'primary', title: 'Primary', component: ButtonPrimaryExample, code: primaryTemplate },
    { id: 'danger', title: 'Danger', component: ButtonDangerExample, code: dangerTemplate },
    {
      id: 'invisible',
      title: 'Invisible',
      component: ButtonInvisibleExample,
      code: invisibleTemplate,
    },
    { id: 'link', title: 'Link', component: ButtonLinkExample, code: linkTemplate },
    { id: 'small', title: 'Small', component: ButtonSmallExample, code: smallTemplate },
    { id: 'medium', title: 'Medium', component: ButtonMediumExample, code: mediumTemplate },
    { id: 'large', title: 'Large', component: ButtonLargeExample, code: largeTemplate },
  ],
};
