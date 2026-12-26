import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Tooltip } from './Tooltip';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Tooltip/Tooltip.css']);
const themes: Theme[] = ['light', 'dark'];

describe('Tooltip styles', () => {
  it.each(themes)('has readable text in the %s theme', (theme) => {
    render(
      <Tooltip content="Save document">
        <button>Save</button>
      </Tooltip>
    );
    const tooltip = screen.getByRole('tooltip');
    const ratio = contrast(resolveStyle(tooltip, 'color'), [resolveStyle(tooltip, 'background-color')], theme);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Tooltip text', () => {
  it('is medium, so it does not look thin on black', () => {
    render(<Tooltip isOpen content="Details"><button>Open</button></Tooltip>);
    expect(resolveStyle(screen.getByRole('tooltip'), 'font-weight')).toBe('var(--typography-emphasis-medium)');
  });
});
