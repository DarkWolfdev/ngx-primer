/**
 * Themes the docs app loads (see `styles` in angular.json) and Seam 2 tests.
 *
 * Interim solution until the Theme service from `ngx-primer/theme` exists (ticket 04): the
 * Theme comes from the `?theme=` query parameter and is applied once after bootstrap.
 */
export const DOCS_THEMES = ['light', 'dark', 'light_high_contrast'] as const;
export type DocsTheme = (typeof DOCS_THEMES)[number];

function isDocsTheme(value: string): value is DocsTheme {
  return (DOCS_THEMES as readonly string[]).includes(value);
}

/**
 * Applies `?theme=<Theme>` from the current URL to the root element: the Color Mode follows
 * the Theme's name (`dark*` -> dark, otherwise light), and the matching light or dark Theme
 * is set. Without the parameter, the attributes from `index.html` stay (Color Mode `auto`).
 */
export function applyThemeFromUrl(document: Document): void {
  const theme = new URLSearchParams(document.location.search).get('theme');
  if (theme === null) {
    return;
  }
  if (!isDocsTheme(theme)) {
    console.warn(`Unknown theme "${theme}". Known: ${DOCS_THEMES.join(', ')}.`);
    return;
  }
  const colorMode = theme.startsWith('dark') ? 'dark' : 'light';
  const root = document.documentElement;
  root.setAttribute('data-color-mode', colorMode);
  root.setAttribute(`data-${colorMode}-theme`, theme);
}
