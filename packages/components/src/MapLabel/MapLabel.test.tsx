import React, { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { MapLabel } from './MapLabel';
import { findPlacement, getMapLabelAnchor, keepOnMap } from './placement';

const root = (container: HTMLElement) => container.querySelector('.superui-map-label') as HTMLElement;
const label = { width: 80, height: 40 };
const map = { width: 300, height: 200 };

afterEach(() => vi.restoreAllMocks());

describe('MapLabel', () => {
  it('shows its text and detail, with a space between them for screen readers', () => {
    const { container } = render(<MapLabel text="12 min" detail="By the river" />);
    expect(container).toHaveTextContent('12 min By the river');
  });

  it('hides its icon from screen readers', () => {
    render(<MapLabel text="12 min" icon={<svg data-testid="icon" />} />);
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('is a button that says if it is chosen', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<MapLabel text="12 min" detail="By the river" onClick={onClick} />);
    const button = screen.getByRole('button', { name: '12 min By the river' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.tab();
    await userEvent.keyboard('{Enter} ');
    expect(onClick).toHaveBeenCalledTimes(2);
    rerender(<MapLabel text="12 min" detail="By the river" onClick={onClick} isSelected />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('draws a pointer on the four sides only', () => {
    const { container, rerender } = render(<MapLabel text="Park" placement="left" />);
    expect(container.querySelector('.superui-map-label__pointer')).toBeInTheDocument();
    for (const placement of ['center', 'top-left'] as const) {
      rerender(<MapLabel text="Park" placement={placement} />);
      expect(container.querySelector('.superui-map-label__pointer')).toBeNull();
    }
  });

  it('passes ref and className', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<MapLabel ref={ref} text="12 min" className="mine" />);
    expect(ref.current).toBe(root(container));
    expect(ref.current).toHaveClass('mine', 'superui-map-label--top');
  });

  it('renders on the server and has no accessibility problems', async () => {
    expect(renderToString(<MapLabel text="12 min" position={{ x: 1, y: 1 }} />)).toContain('12 min');
    const { container } = render(<><MapLabel text="12 min" /><MapLabel text="15 min" onClick={() => {}} /></>);
    expect((await axe(container)).violations).toEqual([]);
  });

  describe('at the edge of the map', () => {
    const onMap = (ui: React.ReactNode) => {
      const box = document.createElement('div');
      vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockReturnValue(box);
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(label.width);
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(label.height);
      vi.spyOn(box, 'clientWidth', 'get').mockReturnValue(map.width);
      vi.spyOn(box, 'clientHeight', 'get').mockReturnValue(map.height);
      return root(render(<>{ui}</>).container);
    };

    it('changes sides', () => {
      expect(onMap(<MapLabel text="12 min" position={{ x: 150, y: 10 }} />)).toHaveClass('superui-map-label--bottom');
    });

    it('can stay on its side', () => {
      expect(onMap(<MapLabel text="12 min" keepInView={false} position={{ x: 150, y: 10 }} />)).toHaveClass('superui-map-label--top');
    });

    it('moves a free label', () => {
      const element = onMap(<MapLabel text="Park" placement="center" position={{ x: 5, y: 100 }} />);
      expect(element.style.getPropertyValue('--superui-map-x')).toBe('40px');
    });
  });
});

describe('getMapLabelAnchor', () => {
  it.each([
    [undefined, 0.5, 1], ['bottom', 0.5, 0], ['left', 1, 0.5], ['right', 0, 0.5], ['center', 0.5, 0.5],
    ['top-left', 1, 1], ['top-right', 0, 1], ['bottom-left', 1, 0], ['bottom-right', 0, 0],
  ] as const)('gives the point for %s', (placement, x, y) => {
    expect(getMapLabelAnchor(placement)).toEqual({ x, y });
  });
});

describe('findPlacement', () => {
  it.each([
    ['keeps the wanted side if there is room', 'top', { x: 150, y: 100 }, 'top'],
    ['goes below at the top edge', 'top', { x: 150, y: 10 }, 'bottom'],
    ['goes left at the right edge', 'right', { x: 290, y: 100 }, 'left'],
    ['goes across from a corner', 'top-left', { x: 5, y: 5 }, 'bottom-right'],
    ['takes a side that fits when the opposite does not', 'top', { x: 5, y: 100 }, 'right'],
    ['keeps the wanted side if none fits', 'top', { x: -500, y: 0 }, 'top'],
  ] as const)('%s', (_, wanted, position, expected) => {
    expect(findPlacement(wanted, position, label, map)).toBe(expected);
  });

  it('waits until the map has a size', () => {
    expect(findPlacement('top', { x: 0, y: 0 }, label, { width: 0, height: 0 })).toBe('top');
  });
});

describe('keepOnMap', () => {
  it('moves only as far as needed', () => {
    expect(keepOnMap({ x: 299, y: 100 }, label, map)).toEqual({ x: 260, y: 100 });
  });

  it('leaves a label that is larger than the map', () => {
    expect(keepOnMap({ x: 5, y: 5 }, { width: 400, height: 300 }, map)).toEqual({ x: 5, y: 5 });
  });
});

describe('MapLabel looks', () => {
  it('draws the exact spot, but not for a free label', () => {
    const { container, rerender } = render(<MapLabel text="Café" spot="square" />);
    expect(container.querySelector('.superui-map-label__spot--square')).toHaveAttribute('aria-hidden', 'true');
    rerender(<MapLabel text="Café" spot="square" placement="center" />);
    expect(container.querySelector('.superui-map-label__spot')).toBeNull();
  });

  it('has three sizes, and says what comes after the text', () => {
    const { container, rerender } = render(<MapLabel text="12 min" size="small" endEnhancer="+2" onClick={() => {}} />);
    expect(container.firstChild).toHaveClass('superui-map-label--small');
    expect(screen.getByRole('button', { name: /12 min\s*\+2/ })).toBeInTheDocument();
    rerender(<MapLabel text="12 min" size="large" />);
    expect(container.firstChild).toHaveClass('superui-map-label--large');
  });

  it('takes your own colors, and swaps them when chosen', () => {
    const resolve = createStyleResolver(['MapLabel/MapLabel.css']);
    const colors = { background: '#7A1F1F', text: '#FFFFFF' };
    const { container, rerender } = render(<MapLabel text="Closed" colors={colors} />);
    const bubble = () => container.querySelector('.superui-map-label__bubble') as Element;
    expect((container.firstChild as HTMLElement).style.getPropertyValue('--superui-own-text')).toBe('#FFFFFF');
    expect(resolve(bubble(), 'color')).toBe('var(--superui-own-text)');
    rerender(<MapLabel text="Closed" colors={colors} isSelected />);
    expect(resolve(bubble(), 'color')).toBe('var(--superui-own-background)');
  });
});
