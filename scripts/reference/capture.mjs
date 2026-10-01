// @ts-check
// Browser side of the Reference Comparison: opens a docs example and its Reference Story in
// the same Theme and viewport, and screenshots the area their content covers.
//
// Both screenshots are cropped to the content's bounding box plus a fixed margin, because the
// two pages wrap their content differently (our example frame is padded, Storybook pads the
// body). Cropping the same way on both sides lines up the content pixel for pixel.

/** @import { Browser, BrowserContextOptions, Page } from '@playwright/test' */

/** Viewport of Seam 2 and of Primer React's own visual tests (its Large breakpoint). */
export const VIEWPORT = { width: 1012, height: 768 };

/** Pixels kept around the content box, so shadows and outlines stay in the screenshot. */
export const MARGIN = 8;

/** @type {BrowserContextOptions} */
const CONTEXT = { viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: 'reduce' };

/**
 * @typedef {object} Shot
 * @property {Buffer} png
 * @property {{ x: number, y: number, width: number, height: number }} clip Page area captured.
 */

/** @param {string} theme */
export const colorSchemeOf = (theme) => (theme.startsWith('dark') ? 'dark' : 'light');

/**
 * Bounding box of what `root` renders, in page coordinates, or `null` if it renders nothing.
 * Runs in the page. Descends through wrappers that paint nothing of their own (a block, flex,
 * or grid box with no border, shadow, or background different from its parent's), and takes
 * the full box of everything else: atomic inline boxes (an inline-flex button), replaced
 * elements, painted boxes (a Banner), and text.
 *
 * @param {Element} root
 */
function contentBox(root) {
  const REPLACED = new Set(['img', 'svg', 'video', 'canvas', 'iframe', 'input', 'textarea']);
  const REPLACED_OR_CONTROL = new Set([...REPLACED, 'select', 'button', 'progress', 'meter']);
  const transparent = (/** @type {string} */ color) =>
    color === 'transparent' || /^rgba\(.*,\s*0\)$/.test(color);
  /** @param {Element | null} element */
  const backgroundBehind = (element) => {
    for (let e = element; e; e = e.parentElement) {
      const color = getComputedStyle(e).backgroundColor;
      if (!transparent(color)) return color;
    }
    return 'rgb(255, 255, 255)';
  };
  /**
   * @param {Element} element
   * @param {CSSStyleDeclaration} style
   */
  const paints = (element, style) =>
    style.boxShadow !== 'none' ||
    style.backgroundImage !== 'none' ||
    ['Top', 'Right', 'Bottom', 'Left'].some(
      (side) =>
        parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 &&
        !['none', 'hidden'].includes(style.getPropertyValue(`border-${side.toLowerCase()}-style`)),
    ) ||
    (!transparent(style.backgroundColor) &&
      style.backgroundColor !== backgroundBehind(element.parentElement));
  /** @param {CSSStyleDeclaration} style */
  const hidden = (style) =>
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    style.clip === 'rect(0px, 0px, 0px, 0px)' ||
    style.clipPath.startsWith('inset(50%');

  /** @type {DOMRect[]} */
  const rects = [];
  /** @param {Node} node */
  const visit = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        if (!child.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(child);
        rects.push(...range.getClientRects());
        continue;
      }
      if (!(child instanceof Element)) continue;
      const style = getComputedStyle(child);
      if (hidden(style)) continue;
      const display = style.display;
      const name = child.localName;
      if (display === 'contents' || (display === 'inline' && !REPLACED.has(name))) {
        if (display === 'inline' && paints(child, style)) rects.push(...child.getClientRects());
        visit(child);
        continue;
      }
      const wrapper =
        !display.startsWith('inline') &&
        !REPLACED_OR_CONTROL.has(name) &&
        !(child instanceof SVGElement) &&
        !paints(child, style);
      if (wrapper) {
        visit(child);
        continue;
      }
      rects.push(child.getBoundingClientRect());
    }
  };
  visit(root);

  const boxes = rects.filter((rect) => rect.width * rect.height > 1);
  if (boxes.length === 0) return null;
  return {
    left: Math.min(...boxes.map((r) => r.left)) + window.scrollX,
    top: Math.min(...boxes.map((r) => r.top)) + window.scrollY,
    right: Math.max(...boxes.map((r) => r.right)) + window.scrollX,
    bottom: Math.max(...boxes.map((r) => r.bottom)) + window.scrollY,
  };
}

/**
 * Screenshots the content of `selector`, cropped to its content box plus `MARGIN`.
 *
 * @param {Page} page
 * @param {string} selector
 * @returns {Promise<Shot>}
 */
async function shootContent(page, selector) {
  const box = await page.locator(selector).evaluate(contentBox);
  if (!box) throw new Error(`${selector} renders nothing visible.`);
  const x = Math.max(0, Math.floor(box.left - MARGIN));
  const y = Math.max(0, Math.floor(box.top - MARGIN));
  const clip = {
    x,
    y,
    width: Math.ceil(box.right + MARGIN) - x,
    height: Math.ceil(box.bottom + MARGIN) - y,
  };
  const png = await page.screenshot({
    clip,
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
  });
  return { png, clip };
}

/**
 * Waits until `element` carries `data-<color scheme>-theme="<theme>"`.
 *
 * @param {Page} page
 * @param {'documentElement' | 'body'} element
 * @param {string} theme
 * @param {string} who For the error message.
 */
async function waitForTheme(page, element, theme, who) {
  const attribute = `data-${colorSchemeOf(theme)}-theme`;
  try {
    await page.waitForFunction(
      ([element, attribute, theme]) => document[element].getAttribute(attribute) === theme,
      /** @type {const} */ ([element, attribute, theme]),
      { timeout: 10_000 },
    );
  } catch {
    throw new Error(`${who} did not apply the Theme "${theme}" (${attribute} is missing).`);
  }
}

/** Waits for web fonts and images, as Primer React's visual tests do. */
async function settle(/** @type {Page} */ page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) =>
        img.complete ? null : new Promise((done) => img.addEventListener('load', done)),
      ),
    );
  });
}

/**
 * Opens a page in a fresh context with the comparison's viewport and the Theme's color scheme,
 * runs `capture`, and closes the context again.
 *
 * @template T
 * @param {Browser} browser
 * @param {string} theme
 * @param {(page: Page) => Promise<T>} capture
 * @returns {Promise<T>}
 */
async function withPage(browser, theme, capture) {
  const context = await browser.newContext({ ...CONTEXT, colorScheme: colorSchemeOf(theme) });
  try {
    return await capture(await context.newPage());
  } finally {
    await context.close();
  }
}

/**
 * Opens our docs example in a Theme and returns its Reference Story id and, if `screenshot`,
 * the screenshot of its content.
 *
 * @param {Browser} browser
 * @param {object} options
 * @param {string} options.docsUrl Base URL of the docs app, ending in `/`.
 * @param {string} options.component
 * @param {string} options.id
 * @param {string} options.theme
 * @param {boolean} [options.screenshot]
 * @returns {Promise<{ referenceStory: string | null, shot?: Shot }>}
 */
export async function captureExample(browser, { docsUrl, component, id, theme, screenshot }) {
  return withPage(browser, theme, async (page) => {
    await page.goto(`${docsUrl}examples/${component}/${id}/?theme=${theme}`);
    const html = page.locator('html[data-docs-ready]');
    await html.waitFor({ state: 'attached' });
    await waitForTheme(page, 'documentElement', theme, 'The docs app');
    const selector = `[data-example="${component}/${id}"]`;
    const referenceStory = await page.locator(selector).getAttribute('data-reference-story');
    if (!screenshot) return { referenceStory };
    // Primer's Storybook decorator wraps every story in `data-a11y-link-underlines="true"`
    // (GitHub's "underline links" preference). Mirror it, so links compare like for like.
    await page.evaluate(() => document.body.setAttribute('data-a11y-link-underlines', 'true'));
    await settle(page);
    return { referenceStory, shot: await shootContent(page, selector) };
  });
}

/**
 * Opens a story of Primer React's Storybook in a Theme and screenshots its content.
 *
 * @param {Browser} browser
 * @param {object} options
 * @param {string} options.storybookUrl Base URL of the Storybook, ending in `/`.
 * @param {string} options.story Story id.
 * @param {string} options.theme
 * @returns {Promise<Shot>}
 */
export async function captureStory(browser, { storybookUrl, story, theme }) {
  return withPage(browser, theme, async (page) => {
    const url = new URL('iframe.html', storybookUrl);
    url.searchParams.set('id', story);
    url.searchParams.set('viewMode', 'story');
    // Primer's Storybook global for the Theme; its values are Primer's Theme names.
    url.searchParams.set('globals', `colorScheme:${theme}`);
    await page.goto(url.toString());
    await page.waitForSelector(
      'body.sb-show-main:not(.sb-show-preparing-story), body.sb-show-errordisplay',
    );
    const error = await page.locator('body.sb-show-errordisplay #error-message').count();
    if (error > 0) {
      const message = await page.locator('#error-message').innerText();
      throw new Error(`Storybook could not render ${story}: ${message.trim()}`);
    }
    await page.waitForSelector('#storybook-root > *', { state: 'attached' });
    // Primer's decorator sets the Theme attributes on <body>, in an effect after rendering.
    await waitForTheme(page, 'body', theme, 'Storybook');
    await settle(page);
    return shootContent(page, '#storybook-root');
  });
}
