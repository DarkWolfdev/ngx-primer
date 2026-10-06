// @ts-check
// The HTML report of the Reference Comparison.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderHtml } from '../report.mjs';

/** @import { Report } from '../report.mjs' */

/** @returns {Report} */
const report = () => ({
  generatedAt: '2026-10-01T00:00:00.000Z',
  reference: { url: '.cache/reference-storybook/38.40.0', version: '38.40.0', pinned: true },
  viewport: { width: 1012, height: 768 },
  themes: ['light', 'dark'],
  threshold: 0.1,
  comparisons: [
    {
      component: 'button',
      id: 'primary',
      story: 'components-button-features--primary',
      theme: 'dark',
      ours: 'button/primary.dark.ours.png',
      reference: 'button/primary.dark.reference.png',
      diff: 'button/primary.dark.diff.png',
      ratio: 0.1234,
      mismatched: 42,
      oursSize: { width: 90, height: 48 },
      referenceSize: { width: 92, height: 48 },
    },
    {
      component: 'button',
      id: 'danger',
      story: 'components-button-features--danger',
      theme: 'light',
      error: 'Storybook could not render <it>',
    },
  ],
  missing: [{ component: 'button', id: 'block' }],
  unknownStories: [{ component: 'button', id: 'link', story: 'components-button--nope' }],
  skipped: [{ component: 'banner', id: 'default', portBaseline: '38.41.0' }],
});

describe('renderHtml', () => {
  it('shows both screenshots, the diff, and the deviation per example and Theme', () => {
    const html = renderHtml(report());
    assert.match(html, /<code>button\/primary<\/code><br><small>dark<\/small>/);
    assert.match(html, /src="button\/primary\.dark\.ours\.png"/);
    assert.match(html, /src="button\/primary\.dark\.reference\.png"/);
    assert.match(html, /src="button\/primary\.dark\.diff\.png"/);
    assert.match(html, /12\.34 %/);
    assert.match(html, /size: ours 90×48, Primer React 92×48/);
  });

  it('lists examples without a Reference Story, unknown stories, and skipped Components', () => {
    const html = renderHtml(report());
    assert.match(html, /Missing Reference Stories[\s\S]*<code>button\/block<\/code>/);
    assert.match(html, /Unknown Reference Stories[\s\S]*components-button--nope/);
    assert.match(
      html,
      /other Port Baseline[\s\S]*<code>banner\/default<\/code>: <code>38\.41\.0<\/code>/,
    );
  });

  it('names the pinned Port Baseline, or warns that a hosted Storybook is not pinned', () => {
    assert.match(renderHtml(report()), /built from <code>@primer\/react@38\.40\.0<\/code>/);
    const hosted = report();
    hosted.reference = {
      url: 'https://primer.style/react/storybook/',
      version: undefined,
      pinned: false,
    };
    assert.match(renderHtml(hosted), /not pinned to a Port Baseline/);
  });

  it('escapes text from the run', () => {
    const html = renderHtml(report());
    assert.match(html, /Storybook could not render &lt;it&gt;/);
    assert.doesNotMatch(html, /<it>/);
  });
});
