import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { accentFromColor } from '@superuikit/tokens/accent';
import { contrast, parse } from '@superuikit/tokens/color';
import tokens from '@superuikit/tokens/json';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { FloatingButton, type FloatingButtonProps } from './FloatingButton';

const resolveStyle = createStyleResolver(['Button/Button.css', 'FloatingButton/FloatingButton.css']);
const show = (props: Partial<FloatingButtonProps> = {}) => {
  render(<FloatingButton icon={<svg />} label="New booking" {...props} />);
  return screen.getByRole(props.as === 'a' ? 'link' : 'button');
};

describe('FloatingButton', () => {
  it('has a name with and without its label showing', () => {
    expect(show()).toHaveAccessibleName('New booking');
    expect(screen.queryByText('New booking')).toBeNull();
  });

  it('writes the label', () => {
    const button = show({ showLabel: true });
    expect(button).toHaveTextContent('New booking');
    expect(button).not.toHaveAttribute('aria-label');
  });

  it('is pressed with a mouse, Enter and Space', async () => {
    const onClick = vi.fn();
    show({ onClick });
    await userEvent.click(screen.getByRole('button'));
    await userEvent.keyboard('{Enter} ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('is not pressed while disabled or loading', () => {
    const onClick = vi.fn();
    const { rerender } = render(<FloatingButton icon={<svg />} label="Add" disabled onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    rerender(<FloatingButton icon={<svg />} label="Add" isLoading onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Add' })).toHaveAttribute('aria-busy', 'true');
  });

  it('can be a link, and gives its ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<FloatingButton ref={ref} as="a" href="/new" icon={<svg />} label="New booking" className="mine" />);
    expect(screen.getByRole('link', { name: 'New booking' })).toHaveAttribute('href', '/new');
    expect(ref.current).toHaveClass('mine');
  });

  it('stays where it is in the page, so the app decides when Tab reaches it', () => {
    render(<><FloatingButton icon={<svg />} label="Add" /><a href="/a">First booking</a></>);
    expect(screen.getByRole('button').nextElementSibling).toBe(screen.getByRole('link'));
  });

  it('floats in a corner of the window, of its parent, or nowhere', () => {
    const { rerender } = render(<FloatingButton icon={<svg />} label="Add" />);
    const get = (name: string) => resolveStyle(screen.getByRole('button'), name);
    expect(get('position')).toBe('fixed');
    expect(get('inset-block-end')).toContain('safe-area-inset-bottom');
    rerender(<FloatingButton icon={<svg />} label="Add" within="parent" corner="top-start" />);
    expect(get('position')).toBe('absolute');
    expect(get('inset-block-start')).toBe('var(--floating-button-offset)');
    rerender(<FloatingButton icon={<svg />} label="Add" corner="none" />);
    expect(screen.getByRole('button')).not.toHaveClass('superui-floating-button--corner');
  });

  it('takes an accent of its own only in the accent color', () => {
    const { rerender } = render(<FloatingButton icon={<svg />} label="Add" kind="accent" accent="blue" />);
    expect(screen.getByRole('button')).toHaveAttribute('data-own-accent', 'blue');
    rerender(<FloatingButton icon={<svg />} label="Add" kind="neutral" accent="blue" />);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-own-accent');
  });

  it('is solid when people ask for less transparency', () => {
    expect(readSource('FloatingButton/FloatingButton.css')).toContain('@media (prefers-reduced-transparency: reduce)');
  });

  it('passes axe, and renders on a server', async () => {
    const ui = <FloatingButton icon={<svg />} label="Add" isSeeThrough />;
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('aria-label="Add"');
  });
});

/* A see-through fill over pure white and pure black. Every other picture is in between. */
describe('FloatingButton words on any picture', () => {
  type Entry = { hex: string; $value: string; dark?: { hex: string } };
  const all = tokens as unknown as Record<string, Entry>;
  const at = (name: string, theme: string) => (theme === 'dark' && all[name].dark?.hex) || all[name].hex;
  const fade = (color: string, opacity: number) => {
    const [r, g, b] = parse(color).rgb.map((part: number) => part * 255);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };
  const opacity = (name: string) => Number(all[`floating-button-opacity-${name}`].$value);
  const lowest = (text: string, ...fill: string[]) =>
    Math.min(...['#ffffff', '#000000'].map((picture) => contrast(text, picture, ...fill)));

  it.each(['light', 'dark'])('neutral and primary, %s', (theme) => {
    const neutral = lowest(at('floating-button-text-neutral', theme), at('floating-button-bg-neutral-translucent', theme));
    const primary = lowest(at('floating-button-text-primary', theme), fade(at('floating-button-bg-primary', theme), opacity('primary')));
    expect(neutral).toBeGreaterThanOrEqual(7);
    expect(primary).toBeGreaterThanOrEqual(7);
  });

  /* The edge lies on the fill, and the fill on the picture. */
  it.each([['light', '#000000'], ['dark', '#ffffff']])('primary has an edge on its own color, %s', (theme, picture) => {
    const edge = at('floating-button-edge', theme);
    const solid = at('floating-button-bg-primary', theme);
    const through = fade(solid, opacity('primary'));
    expect(contrast(edge, solid)).toBeGreaterThanOrEqual(3);
    expect(contrast(picture, picture, through, edge)).toBeGreaterThanOrEqual(3);
  });

  it('neutral has an edge on black in dark mode', () => {
    const edge = at('floating-button-edge-neutral', 'dark');
    for (const fill of ['floating-button-bg-neutral', 'floating-button-bg-neutral-translucent']) {
      expect(contrast('#000000', '#000000', at(fill, 'dark'), edge), fill).toBeGreaterThanOrEqual(3);
    }
  });

  it.each(['black', 'blue', 'purple', 'magenta', 'teal', 'green'])('accent %s, also under the pointer and pressed', (accent) => {
    const css = readSource('../../tokens/build/css/tokens.css');
    const rule = css.slice(css.indexOf(`[data-accent="${accent}"]`)).split('}')[0];
    for (const theme of ['light', 'dark']) {
      const part = (name: string) => rule.match(new RegExp(`--color-accent-${theme}-${name}: ([^;]+);`))?.[1] ?? '';
      const fill = fade(part('control-active'), opacity('accent'));
      for (const layer of ['rgba(0, 0, 0, 0)', at('color-background-hover', theme), at('color-background-active', theme)]) {
        expect(lowest(part('fill-text'), fill, layer), `${theme} ${layer}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('a brand color of any lightness', () => {
    for (const color of ['#7A1FA2', '#FFD400', '#0B0B0B', '#777777', '#E11900', '#00A86B', '#F5F5F5', '#1266F1']) {
      for (const theme of ['light', 'dark'] as const) {
        const accent = accentFromColor(color)[theme];
        expect(lowest(accent['fill-text'], fade(accent['control-active'], opacity('accent'))), color).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
