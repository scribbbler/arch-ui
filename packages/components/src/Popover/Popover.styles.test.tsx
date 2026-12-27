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
    await waitFor(() => expect(resolveStyle(panel, 'opacity')).not.toBe('0'));
  });

  it.each(themes)('has readable text in the %s theme', (theme) => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    const ratio = contrast(resolveStyle(panel, 'color'), [resolveStyle(panel, 'background-color')], theme);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    { position: 'start', ltr: 'inset-inline-end', rtl: 'calc(-1 * var(--spacing-component-xsmall)) auto' },
    { position: 'end', ltr: 'inset-inline-start', rtl: 'auto calc(-1 * var(--spacing-component-xsmall))' },
  ] as const)('keeps the $position arrow next to the trigger in right-to-left pages', ({ position, ltr, rtl }) => {
    render(
      <Popover isOpen showArrow position={position} onClose={() => undefined} content="Details">
        <button>Open</button>
      </Popover>
    );
    const arrow = document.querySelector('.superui-popover__arrow') as Element;
    expect(resolveStyle(arrow, ltr)).toBe('calc(-1 * var(--spacing-component-xsmall))');
    document.documentElement.dir = 'rtl';
    expect(resolveStyle(arrow, 'inset-inline')).toBe(rtl);
    document.documentElement.removeAttribute('dir');
  });
});

describe('Popover edge', () => {
  it('draws the panel and its arrow with the same line, and leaves room inside', () => {
    render(
      <Popover isOpen showArrow onClose={() => undefined} content={<div className="superui-popover__padding">Details</div>}>
        <button>Open</button>
      </Popover>
    );
    const line = 'var(--border-width-default) solid var(--popover-border)';
    expect(resolveStyle(screen.getByRole('dialog'), 'border')).toBe(line);
    expect(resolveStyle(document.querySelector('.superui-popover__arrow') as Element, 'border')).toBe(line);
    expect(resolveStyle(screen.getByText('Details'), 'padding')).toBe('var(--spacing-component-large)');
  });
});
