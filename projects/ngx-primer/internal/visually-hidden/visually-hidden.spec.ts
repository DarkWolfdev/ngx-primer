import { render, screen } from '@testing-library/angular';
import { PrButton } from 'ngx-primer/button';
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
    ['Button', `<button prButton loading>Save</button>`, [PrButton]],
  ])('are loaded by %s', async (_, template, imports) => {
    await render(template, { imports });

    expect(visuallyHiddenStyles()).toHaveLength(1);
  });

  it('are added once for all Components that use them', async () => {
    await render(
      `<pr-spinner /> Issues <pr-counter-label>3</pr-counter-label>
       <button prButton [count]="2" loading>Save</button>`,
      { imports: [PrSpinner, PrCounterLabel, PrButton] },
    );

    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(visuallyHiddenStyles()).toHaveLength(1);
    expect(document.querySelectorAll('.pr-VisuallyHidden').length).toBeGreaterThan(3);
  });
});
