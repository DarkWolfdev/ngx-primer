// @ts-check
// HTML and JSON report of the Reference Comparison: per docs example and Theme, our screenshot,
// the screenshot of the Reference Story, a diff image, and the share of differing pixels.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * @typedef {object} ExampleRef
 * @property {string} component Component slug (entry point name), e.g. `button`.
 * @property {string} id Example id, e.g. `primary`.
 */

/**
 * @typedef {object} Comparison
 * @property {string} component
 * @property {string} id
 * @property {string} story Reference Story id.
 * @property {string} theme
 * @property {string} [ours] Our screenshot, relative to the report folder.
 * @property {string} [reference] The Reference Story's screenshot, relative to the report folder.
 * @property {string} [diff] Diff image, relative to the report folder.
 * @property {number} [ratio] Share of differing pixels (0 to 1).
 * @property {number} [mismatched] Differing pixels.
 * @property {{ width: number, height: number }} [oursSize]
 * @property {{ width: number, height: number }} [referenceSize]
 * @property {string} [error] Why the comparison could not be made.
 */

/**
 * @typedef {object} ReferenceSource
 * @property {string} url Where the Storybook was loaded from (a URL or a local folder).
 * @property {string | undefined} version `@primer/react` version it was built from, if known.
 * @property {boolean} pinned Whether it was built from that version's tag.
 */

/**
 * @typedef {object} Report
 * @property {string} generatedAt ISO date.
 * @property {ReferenceSource} reference
 * @property {{ width: number, height: number }} viewport
 * @property {string[]} themes
 * @property {number} threshold Per-pixel color tolerance of the diff.
 * @property {Comparison[]} comparisons
 * @property {ExampleRef[]} missing Examples without a Reference Story.
 * @property {(ExampleRef & { story: string })[]} unknownStories Reference Stories the Storybook does not have.
 * @property {(ExampleRef & { portBaseline: string })[]} skipped Examples of Components at another Port Baseline.
 */

/** @param {string} text */
const escape = (text) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );

/** @param {number} ratio */
export const formatRatio = (ratio) => `${(ratio * 100).toFixed(2)} %`;

/** @param {{ width: number, height: number }} size */
const formatSize = (size) => `${size.width}×${size.height}`;

/** @param {ExampleRef} example */
const exampleName = (example) => `${example.component}/${example.id}`;

/** @param {ExampleRef[]} examples */
const exampleList = (examples) =>
  `<ul>${examples.map((e) => `<li><code>${escape(exampleName(e))}</code></li>`).join('')}</ul>`;

/** Screenshots are shown at this multiple of their size. */
const ZOOM = 2;

/** @param {Comparison} c */
function row(c) {
  /**
   * Shown at twice its size, pixelated, so single-pixel differences are visible.
   *
   * @param {string | undefined} src
   * @param {{ width: number, height: number } | undefined} size
   * @param {string} alt
   */
  const image = (src, size, alt) =>
    src && size
      ? `<a href="${escape(src)}"><img src="${escape(src)}" alt="${escape(alt)}" width="${size.width * ZOOM}" height="${size.height * ZOOM}"></a>`
      : '';
  const diffSize = c.oursSize &&
    c.referenceSize && {
      width: Math.max(c.oursSize.width, c.referenceSize.width),
      height: Math.max(c.oursSize.height, c.referenceSize.height),
    };
  const name = exampleName(c);
  let value;
  if (c.error) {
    value = `<span class="error">${escape(c.error)}</span>`;
  } else {
    value = `<strong>${formatRatio(c.ratio ?? 0)}</strong><br><small>${c.mismatched} px</small>`;
    if (c.oursSize && c.referenceSize) {
      const same =
        c.oursSize.width === c.referenceSize.width && c.oursSize.height === c.referenceSize.height;
      value += same
        ? `<br><small>${formatSize(c.oursSize)}</small>`
        : `<br><small class="warn">size: ours ${formatSize(c.oursSize)}, Primer React ${formatSize(c.referenceSize)}</small>`;
    }
  }
  return `<tr>
  <th scope="row"><code>${escape(name)}</code><br><small>${escape(c.theme)}</small><br><small><code>${escape(c.story)}</code></small></th>
  <td class="value">${value}</td>
  <td>${image(c.ours, c.oursSize, `${name}, ${c.theme}, ngx-primer`)}</td>
  <td>${image(c.reference, c.referenceSize, `${name}, ${c.theme}, Primer React`)}</td>
  <td>${image(c.diff, diffSize, `${name}, ${c.theme}, differing pixels`)}</td>
</tr>`;
}

/**
 * Renders the report as a self-contained HTML page. Image paths are relative to the page.
 *
 * @param {Report} report
 */
export function renderHtml(report) {
  const { reference } = report;
  const source = reference.pinned
    ? `Primer React's Storybook built from <code>@primer/react@${escape(reference.version ?? '')}</code> (<code>${escape(reference.url)}</code>).`
    : `<span class="warn">Primer React's Storybook from <code>${escape(reference.url)}</code>, not pinned to a Port Baseline` +
      `${reference.version ? ` (claims <code>${escape(reference.version)}</code>)` : ''}. ` +
      `A hosted Storybook is built from Primer React's main branch, so differences can come from Port Drift.</span>`;
  const compared = report.comparisons.filter((c) => !c.error);
  const sections = [
    `<p>${source}</p>`,
    `<p>Viewport ${formatSize(report.viewport)}, Themes ${report.themes.map((t) => `<code>${escape(t)}</code>`).join(', ')}. ` +
      `Both sides are cropped to their content plus a margin. The value is the share of pixels that differ ` +
      `(pixelmatch, threshold ${report.threshold}); a size difference counts as differing pixels. ` +
      `It informs reviews and is not a pass/fail criterion.</p>`,
    `<p>${compared.length} comparison(s), ${report.comparisons.length - compared.length} failed, ` +
      `${report.missing.length} example(s) without a Reference Story.</p>`,
  ];
  if (report.missing.length > 0) {
    sections.push(
      `<h2>Missing Reference Stories</h2><p>Add <code>referenceStory</code> to these examples in their Component's docs file, if Primer React's Storybook has a matching story.</p>${exampleList(report.missing)}`,
    );
  }
  if (report.unknownStories.length > 0) {
    sections.push(
      `<h2>Unknown Reference Stories</h2><p>The Storybook has no story with these ids.</p><ul>${report.unknownStories
        .map(
          (e) => `<li><code>${escape(exampleName(e))}</code>: <code>${escape(e.story)}</code></li>`,
        )
        .join('')}</ul>`,
    );
  }
  if (report.skipped.length > 0) {
    sections.push(
      `<h2>Skipped: other Port Baseline</h2><p>The Storybook was built from <code>${escape(reference.version ?? '?')}</code>. Run the comparison with <code>--version</code> set to these Components' Port Baseline.</p><ul>${report.skipped
        .map(
          (e) =>
            `<li><code>${escape(exampleName(e))}</code>: <code>${escape(e.portBaseline)}</code></li>`,
        )
        .join('')}</ul>`,
    );
  }
  if (report.comparisons.length > 0) {
    sections.push(`<h2>Comparisons</h2>
<div class="scroll"><table>
<thead><tr><th scope="col">Example</th><th scope="col">Deviation</th><th scope="col">ngx-primer</th><th scope="col">Primer React</th><th scope="col">Differing pixels</th></tr></thead>
<tbody>
${report.comparisons.map(row).join('\n')}
</tbody>
</table></div>`);
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reference Comparison</title>
<style>
  body { font: 14px/1.5 system-ui, sans-serif; margin: 0 auto; padding: 24px 16px; max-width: 1400px; color: #1f2328; background: #fff; }
  h1 { margin-top: 0; }
  code { font-size: 0.92em; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border-top: 1px solid #d1d9e0; padding: 8px; text-align: left; vertical-align: top; }
  thead th { position: sticky; top: 0; background: #f6f8fa; }
  td img { display: block; max-width: none; image-rendering: pixelated; background: repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0 / 16px 16px; outline: 1px solid #d1d9e0; }
  .value { min-width: 12em; }
  .warn { color: #9a6700; }
  .error { color: #d1242f; }
</style>
</head>
<body>
<h1>Reference Comparison</h1>
<p><small>Generated ${escape(report.generatedAt)}</small></p>
${sections.join('\n')}
</body>
</html>
`;
}

/**
 * Writes `index.html` and `report.json` into `dir` (the screenshots are already there).
 *
 * @param {string} dir
 * @param {Report} report
 */
export function writeReport(dir, report) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), renderHtml(report));
  writeFileSync(join(dir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  return join(dir, 'index.html');
}
