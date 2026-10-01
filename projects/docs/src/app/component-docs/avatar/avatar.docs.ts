import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrAvatar } from 'ngx-primer/avatar';
import { ComponentDocs } from '../../examples/docs-model';

// Each example is a standalone component. Its template lives in a constant so the docs show
// exactly the code that runs.

const defaultTemplate = `<pr-avatar><img src="avatars/person.svg" alt="Mona" /></pr-avatar>`;
@Component({
  selector: 'app-avatar-default-example',
  imports: [PrAvatar],
  template: defaultTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AvatarDefaultExample {}

const squareTemplate = `<pr-avatar square><img src="avatars/organization.svg" alt="Primer" /></pr-avatar>`;
@Component({
  selector: 'app-avatar-square-example',
  imports: [PrAvatar],
  template: squareTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AvatarSquareExample {}

const sizesTemplate = `
<pr-avatar [size]="16"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="20"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="24"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="28"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="32"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="40"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="48"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
<pr-avatar [size]="64"><img src="avatars/person.svg" alt="Mona" /></pr-avatar>
`;
@Component({
  selector: 'app-avatar-sizes-example',
  imports: [PrAvatar],
  template: sizesTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AvatarSizesExample {}

const responsiveTemplate = `
<pr-avatar [size]="{ narrow: 20, regular: 32, wide: 48 }">
  <img src="avatars/person.svg" alt="Mona" />
</pr-avatar>
`;
@Component({
  selector: 'app-avatar-responsive-example',
  imports: [PrAvatar],
  template: responsiveTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AvatarResponsiveExample {}

const decorativeTemplate = `
<span>
  <pr-avatar><img src="avatars/person.svg" /></pr-avatar>
  monalisa
</span>
`;
@Component({
  selector: 'app-avatar-decorative-example',
  imports: [PrAvatar],
  template: decorativeTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AvatarDecorativeExample {}

export const docs: ComponentDocs = {
  examples: [
    {
      id: 'default',
      title: 'Default',
      component: AvatarDefaultExample,
      code: defaultTemplate,
      referenceStory: 'components-avatar--default',
    },
    {
      id: 'square',
      title: 'Square',
      component: AvatarSquareExample,
      code: squareTemplate,
      referenceStory: 'components-avatar-features--square',
    },
    {
      id: 'sizes',
      title: 'Sizes',
      component: AvatarSizesExample,
      code: sizesTemplate,
    },
    {
      id: 'responsive',
      title: 'Size per viewport range',
      component: AvatarResponsiveExample,
      code: responsiveTemplate,
    },
    {
      id: 'decorative',
      title: 'Next to a name',
      component: AvatarDecorativeExample,
      code: decorativeTemplate,
    },
  ],
  accessibility: [
    "`<pr-avatar>` wraps a native `<img>`, and the image's `alt` is the Avatar's accessible name. Describe the person or organization in `alt` when the Avatar stands alone.",
    'When the name is right next to the Avatar, leave `alt` out: the Avatar then gets `alt=""` and is decorative, so screen readers do not read the name twice.',
    'Use a round Avatar for people and a `square` one for organizations, teams, and bots. The shape is a visual hint only; say what the Avatar shows in `alt` or the adjacent text.',
    "See Primer's [Avatar guidance](https://primer.style/product/components/avatar/).",
  ],
};
