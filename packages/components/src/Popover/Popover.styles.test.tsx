import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Popover } from './Popover';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Popover/Popover.css']);
const themes: Theme[] = ['light', 'dark'];

const renderOpen = () =>
  render(
    <Popover isOpen onClose={() => undefined} content="Details">
      <button>Open</button>
    </Popover>
  );

describe('Popover styles', () => {
  it('shows the panel once it is placed', async () => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    await waitFor(() => expect(resolveStyle(panel, 'opacity')).toBe('1'));
  });

  it.each(themes)('has readable text in the %s theme', (theme) => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    const ratio = contrast(resolveStyle(panel, 'color'), [resolveStyle(panel, 'background-color')], theme);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
