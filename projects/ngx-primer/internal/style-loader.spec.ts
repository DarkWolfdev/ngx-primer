import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/angular';
import { PrStyleLoader, loadStyles } from 'ngx-primer/internal';

// Every loader needs its own selector: Angular derives the component ID (and with it the
// registered styles) from the selector, so two loaders without one would share their styles.
@Component({
  selector: 'pr-spec-one-styles',
  template: '',
  styles: '.pr-SpecLoaderOne { color: rebeccapurple; }',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpecStylesOne {}

@Component({
  selector: 'pr-spec-two-styles',
  template: '',
  styles: '.pr-SpecLoaderTwo { color: tomato; }',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpecStylesTwo {}

@Directive({ selector: '[prSpecOne]' })
class SpecOne {
  constructor() {
    loadStyles(SpecStylesOne);
  }
}

@Directive({ selector: '[prSpecTwo]' })
class SpecTwo {
  constructor() {
    inject(PrStyleLoader).load(SpecStylesTwo);
  }
}

/** The `<style>` elements in the document that contain `text`. */
function stylesContaining(text: string): HTMLStyleElement[] {
  return Array.from(document.querySelectorAll('style')).filter((style) =>
    style.textContent?.includes(text),
  );
}

describe('the style loader (ngx-primer/internal)', () => {
  it('adds the styles of a loader component to the document head', async () => {
    await render(`<span prSpecOne>One</span>`, { imports: [SpecOne] });

    const [style, ...rest] = stylesContaining('.pr-SpecLoaderOne');
    expect(rest).toHaveLength(0);
    expect(style.parentElement).toBe(document.head);
  });

  it('adds them exactly once, however many directives load them', async () => {
    const { rerender } = await render(
      `<span prSpecOne>One</span><span prSpecOne>Two</span>
       @if (more) { <span prSpecOne>Three</span> }`,
      { imports: [SpecOne], componentProperties: { more: false } },
    );

    await rerender({ componentProperties: { more: true } });

    expect(stylesContaining('.pr-SpecLoaderOne')).toHaveLength(1);
  });

  it('keeps the styles when the elements that loaded them are removed', async () => {
    const { rerender } = await render(`@if (shown) { <span prSpecOne>One</span> }`, {
      imports: [SpecOne],
      componentProperties: { shown: true },
    });

    await rerender({ componentProperties: { shown: false } });

    expect(stylesContaining('.pr-SpecLoaderOne')).toHaveLength(1);
  });

  it('loads every loader component once', async () => {
    await render(`<span prSpecOne>One</span><span prSpecTwo>Two</span><span prSpecTwo>2</span>`, {
      imports: [SpecOne, SpecTwo],
    });

    expect(stylesContaining('.pr-SpecLoaderOne')).toHaveLength(1);
    expect(stylesContaining('.pr-SpecLoaderTwo')).toHaveLength(1);
  });

  it('removes the styles when the application is destroyed', async () => {
    await render(`<span prSpecOne>One</span>`, { imports: [SpecOne] });

    TestBed.resetTestingModule();

    expect(stylesContaining('.pr-SpecLoaderOne')).toHaveLength(0);
  });
});
