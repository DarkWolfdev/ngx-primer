/**
 * Typography of the docs pages, shared by every page component (Component pages, guides, home)
 * and by the parts they are built from. Each component adds it to its own `styles`, so the
 * rules reach only that component's template: examples rendered inside a page keep the look
 * they have on their own example page.
 *
 * The font family and the 16px base size come from the Docs Shell (`shell.ts`).
 */
export const PAGE_STYLES = `
  :host {
    display: block;
  }
  [id] {
    /* Below the Docs Shell's sticky header when a link jumps here. */
    scroll-margin-top: calc(var(--base-size-64) + var(--base-size-24));
  }
  h1 {
    margin-block: 0 var(--base-size-16);
    font-size: var(--text-display-size);
    font-weight: var(--text-display-weight);
    line-height: var(--text-display-lineHeight);
  }
  h2 {
    padding-block-end: var(--base-size-8);
    margin-block: var(--base-size-48) var(--base-size-24);
    font-size: var(--text-title-size-large);
    font-weight: var(--base-text-weight-medium);
    line-height: var(--text-title-lineHeight-large);
    border-bottom: var(--borderWidth-thin) solid var(--borderColor-muted);
  }
  h3 {
    margin-block: var(--base-size-40) var(--base-size-16);
    font-size: var(--text-title-size-medium);
    font-weight: var(--text-title-weight-medium);
    line-height: var(--text-title-lineHeight-medium);
  }
  h4 {
    margin-block: var(--base-size-24) var(--base-size-8);
    font-size: var(--text-title-size-small);
    font-weight: var(--text-title-weight-small);
    line-height: var(--text-title-lineHeight-small);
  }
  p,
  ul {
    margin-block: 0 var(--base-size-16);
  }
  li + li {
    margin-block-start: var(--base-size-4);
  }
  .lead {
    margin-block-end: var(--base-size-32);
    font-size: var(--text-subtitle-size);
    line-height: var(--text-subtitle-lineHeight);
    color: var(--fgColor-muted);
  }
  code {
    padding: 0.2em 0.4em;
    font-family: var(--fontStack-monospace);
    font-size: var(--text-codeInline-size);
    /* Default text color also in muted text: muted on the chip falls short of 4.5:1 in dark_dimmed. */
    color: var(--fgColor-default);
    background-color: var(--bgColor-neutral-muted);
    border-radius: var(--borderRadius-medium);
  }
  .code {
    margin-block: 0 var(--base-size-24);
    overflow: hidden;
    border: var(--borderWidth-thin) solid var(--borderColor-default);
    border-radius: var(--borderRadius-large);
  }
  /* A live demo: Components in their own type, as on an example page (Base Styles on body). */
  .demo {
    padding: var(--base-size-24);
    margin-block: 0 var(--base-size-24);
    font-family: var(--BaseStyles-fontFamily, var(--fontStack-system));
    font-size: var(--text-body-size-medium);
    line-height: var(--BaseStyles-lineHeight, var(--base-text-lineHeight-normal));
    border: var(--borderWidth-thin) solid var(--borderColor-default);
    border-radius: var(--borderRadius-large);
  }
  .table-wrapper {
    margin-block: 0 var(--base-size-24);
    overflow-x: auto;
    border: var(--borderWidth-thin) solid var(--borderColor-default);
    border-radius: var(--borderRadius-large);
  }
  .table-wrapper:focus-visible {
    outline: var(--focus-outline);
    outline-offset: var(--base-size-2);
  }
  table {
    width: 100%;
    font-size: var(--text-body-size-medium);
    line-height: var(--text-body-lineHeight-medium);
    border-collapse: collapse;
  }
  caption {
    padding: var(--base-size-12) var(--base-size-16);
    font-weight: var(--base-text-weight-semibold);
    text-align: start;
    border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
  }
  th,
  td {
    padding: var(--base-size-12) var(--base-size-16);
    text-align: start;
    vertical-align: top;
  }
  tbody tr + tr > * {
    border-top: var(--borderWidth-thin) solid var(--borderColor-muted);
  }
  thead th {
    font-weight: var(--base-text-weight-semibold);
    color: var(--fgColor-muted);
    background-color: var(--bgColor-muted);
    border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
  }
  tbody th {
    font-weight: var(--base-text-weight-semibold);
  }
  @media (width < 768px) {
    h1 {
      font-size: var(--text-title-size-large);
    }
  }
`;
