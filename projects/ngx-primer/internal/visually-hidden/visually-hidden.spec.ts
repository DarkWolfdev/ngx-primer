import { render } from '@testing-library/angular';
import { PrCounterLabel } from 'ngx-primer/counter-label';
import { PrSpinner } from 'ngx-primer/spinner';

/** The `<style>` elements in the document with a rule for `.pr-VisuallyHidden`. */
function visuallyHiddenStyles(): HTMLStyleElement[] {
  return Array.from(document.querySelectorAll('style')).filter((style) =>
    /\.pr-VisuallyHidden\s*(\{|:not)/.test(style.textContent ?? ''),
  );
}

describe('the shared VisuallyHidden styles (ngx-primer/internal)', () => {
  it.each([
    ['Spinner', `<pr-spinner />`, [PrSpinner]],
    ['CounterLabel', `Issues <pr-counter-label>3</pr-counter-label>`, [PrCounterLabel]],
  ])('are loaded by %s', async (_, template, imports) => {
    await render(template, { imports });

    expect(visuallyHiddenStyles()).toHaveLength(1);
  });

  it('are added once for all Components that use them', async () => {
    await render(`<pr-spinner /> Issues <pr-counter-label>3</pr-counter-label>`, {
      imports: [PrSpinner, PrCounterLabel],
    });

    expect(visuallyHiddenStyles()).toHaveLength(1);
    expect(document.querySelectorAll('.pr-VisuallyHidden').length).toBe(3);
  });
});
