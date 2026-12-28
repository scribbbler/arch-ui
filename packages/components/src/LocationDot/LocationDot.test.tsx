import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { LocationDot } from './LocationDot';

const name = () => screen.getByRole('img').getAttribute('aria-label');

describe('LocationDot', () => {
  it('says how sure the place is', () => {
    const { rerender } = render(<LocationDot />);
    expect(name()).toBe('You are here');
    rerender(<LocationDot accuracyRadius={40} />);
    expect(name()).toBe('You are near here');
    rerender(<LocationDot isLost accuracyRadius={40} heading={90} />);
    expect(name()).toBe('Your last known place');
  });

  it.each([[0, 'north'], [44, 'northeast'], [90, 'east'], [180, 'south'], [350, 'north'], [-90, 'west'], [450, 'east']])(
    'says that %d degrees faces %s',
    (heading, direction) => {
      render(<LocationDot heading={heading} />);
      expect(name()).toBe(`You are here, facing ${direction}`);
    }
  );

  it('takes other words', () => {
    render(<LocationDot heading={90} labels={{ here: 'Je bent hier', facing: (degrees) => `${degrees} graden` }} />);
    expect(name()).toBe('Je bent hier, 90 graden');
  });

  it('draws the circle and the direction only when they are known', () => {
    const { container, rerender } = render(<LocationDot />);
    expect(container.querySelector('.superui-location-dot__accuracy, .superui-location-dot__turning')).toBeNull();
    rerender(<LocationDot accuracyRadius={40} heading={10} />);
    expect(container.querySelector('.superui-location-dot__accuracy')).toBeInTheDocument();
    expect(container.querySelector('.superui-location-dot__turning')).toBeInTheDocument();
    rerender(<LocationDot accuracyRadius={40} heading={10} isLost />);
    expect(container.querySelector('.superui-location-dot__accuracy, .superui-location-dot__turning')).toBeNull();
  });

  it('draws an arrow instead of a dot', () => {
    const { container } = render(<LocationDot kind="arrow" />);
    expect(container.querySelector('circle')).toBeNull();
    expect(container.querySelector('path')).toBeInTheDocument();
  });

  it('comes in three sizes, around the same place', () => {
    const resolve = createStyleResolver(['LocationDot/LocationDot.css']);
    const { container, rerender } = render(<LocationDot kind="arrow" size="small" />);
    const root = () => container.firstChild as Element;
    expect(resolve(root(), 'inline-size')).toBe('var(--location-dot-size-small)');
    rerender(<LocationDot kind="arrow" size="large" position={{ x: 1, y: 2 }} />);
    expect(resolve(root(), 'inline-size')).toBe('var(--location-dot-size-large)');
    expect((root() as HTMLElement).style.getPropertyValue('--superui-map-anchor-x')).toBe('50%');
    rerender(<LocationDot />);
    expect(resolve(root(), 'inline-size')).toBe('var(--location-dot-size)');
  });

  it('passes ref, className and position', () => {
    const ref = createRef<HTMLDivElement>();
    render(<LocationDot ref={ref} className="mine" position={{ x: 30, y: 40 }} />);
    expect(ref.current).toHaveClass('mine', 'superui-map-placed');
    expect(ref.current?.style.getPropertyValue('--superui-map-y')).toBe('40px');
  });

  it('renders on the server and has no accessibility problems', async () => {
    expect(renderToString(<LocationDot heading={10} />)).toContain('You are here');
    const { container } = render(<LocationDot heading={10} accuracyRadius={20} />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
