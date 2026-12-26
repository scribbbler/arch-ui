import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { MapControls } from './MapControls';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'MapControls/MapControls.css']);
const inHighContrast = createStyleResolver(['MapControls/MapControls.css'], { queries: { '(forced-colors: active)': true } });
const noop = () => {};

describe('MapControls styles', () => {
  it('joins the zoom buttons with a line and square corners', () => {
    render(<MapControls onZoomIn={noop} onZoomOut={noop} />);
    const [zoomIn, zoomOut] = screen.getAllByRole('button');
    expect(resolveStyle(zoomOut, 'border-block-start')).toBe('var(--border-width-divider) solid var(--color-border-divider)');
    expect(resolveStyle(zoomIn, 'border-end-end-radius')).toMatch(/^0(px)?$/);
    expect(resolveStyle(zoomOut, 'border-start-start-radius')).toMatch(/^0(px)?$/);
  });

  it('shows the accent color when your place is found or the layers are open', () => {
    const { rerender } = render(<MapControls onLocate={noop} onLayersClick={noop} />);
    const colors = () => screen.getAllByRole('button').map((button) => resolveStyle(button, 'color'));
    expect(colors()).not.toContain('var(--color-accent-text)');
    rerender(<MapControls onLocate={noop} onLayersClick={noop} locateStatus="found" isLayersOpen />);
    expect(colors()).toEqual(['var(--color-accent-text)', 'var(--color-accent-text)']);
  });

  it('has an edge in high contrast mode', () => {
    const { container } = render(<MapControls onZoomIn={noop} />);
    const set = container.querySelector<HTMLElement>('.superui-map-controls__set') as HTMLElement;
    expect(inHighContrast(set, 'border-color').toLowerCase()).toBe('buttonborder');
  });
});
