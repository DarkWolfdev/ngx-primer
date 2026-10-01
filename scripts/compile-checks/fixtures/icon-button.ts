// IconButton: `icon` and `aria-label` are required, so a template without either does not
// compile. An IconButton without an accessible name cannot be built.

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrIconButton } from 'ngx-primer/icon-button';
import { SearchIcon } from 'ngx-primer/octicons';

@Component({
  selector: 'app-icon-button-valid',
  imports: [PrIconButton],
  template: `
    <button prIconButton [icon]="SearchIcon" aria-label="Search"></button>
    <button prIconButton [icon]="SearchIcon" [aria-label]="label"></button>
    <a prIconButton href="/search" [icon]="SearchIcon" aria-label="Search"></a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconButtonValid {
  protected readonly SearchIcon = SearchIcon;
  protected readonly label = 'Search';
}

@Component({
  selector: 'app-icon-button-invalid',
  imports: [PrIconButton],
  template: `
    <!-- @expect-error NG8008 Required input 'icon' from component PrIconButton must be specified. -->
    <button prIconButton aria-label="Search"></button>

    <!-- @expect-error NG8008 Required input 'aria-label' from component PrIconButton must be specified. -->
    <button prIconButton [icon]="SearchIcon"></button>

    <!-- An attribute binding sets the attribute, not the input. -->
    <!-- @expect-error NG8008 Required input 'aria-label' -->
    <button prIconButton [icon]="SearchIcon" [attr.aria-label]="label"></button>

    <!-- @expect-error NG8008 Required input 'aria-label' -->
    <a prIconButton href="/search" [icon]="SearchIcon"></a>

    <!-- @expect-error NG8008 Required inputs 'icon', 'aria-label' -->
    <button prIconButton></button>

    <!-- @expect-error TS2322 -->
    <button prIconButton icon="search" aria-label="Search"></button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconButtonInvalid {
  protected readonly SearchIcon = SearchIcon;
  protected readonly label = 'Search';
}
