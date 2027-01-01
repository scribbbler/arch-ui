import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Sheet } from './Sheet';

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: ReturnType<typeof createStyleResolver>) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Sheet/Sheet.css'], { queries: { '(width < 600px)': false } });

describe('Sheet styles', () => {
  it('leaves room in the body for the focus ring of a field', () => {
    render(<Sheet isOpen title="Title" onClose={() => undefined}>Body</Sheet>);
    expect(resolveStyle(screen.getByText('Body'), 'padding-block')).toBe('var(--superui-sheet-ring-room)');
  });
});

describe.each(['light', 'dark'] as const)('Sheet colors in the %s theme', (theme) => {
  it('has readable text and stands apart from a dark page', () => {
    render(<Sheet isOpen title="Title" onClose={() => undefined} />);
    const panel = screen.getByRole('dialog');
    const background = resolveStyle(panel, 'background-color');
    expect(background).toBe('var(--sheet-bg)');
    expect(contrast('var(--color-text-default)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-text-subtle)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    if (theme === 'dark') {
      expect(contrast(background, ['var(--color-background-default)'], theme)).toBeGreaterThan(1.2);
    }
  });
});

describe('Sheet focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<Sheet isOpen title="Title" onClose={() => undefined} />);
    const resolve = createStyleResolver(['Button/Button.css', 'Sheet/Sheet.css'], { queries: { '(width < 600px)': false } });
    expect(getRings(screen.getByRole('button', { name: /close/i }), resolve)).toHaveLength(1);
  });
});

describe('Sheet title', () => {
  it('is smaller than the title of a dialog', () => {
    render(<h2 className="superui-sheet__title">Filters</h2>);
    const resolve = createStyleResolver(['Sheet/Sheet.css']);
    expect(resolve(screen.getByText('Filters'), 'font-size')).toBe('var(--typography-scale-heading-xsmall-font-size)');
  });
});
