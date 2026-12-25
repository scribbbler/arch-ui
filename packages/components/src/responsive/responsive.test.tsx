import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { readSource } from '../test-utils/cascade';
import breakpoints from '../../../tokens/src/primitive/breakpoint.json';
import { Box, FlexGrid, FlexGridItem, Grid, GridItem, Inline, Layout, LayoutContent, LayoutSidebar, Stack } from '..';

/** What a custom property gives at each screen size, from narrow to wide. */
const bySize = (element: Element, name: string) =>
  Array.from((element as HTMLElement).style.getPropertyValue(name).matchAll(/var\(--superui-at-(\w+), ((?:[^()]|\([^()]*(?:\([^()]*\))?[^()]*\))*)\)/g)).map((match) => match[2]);
const first = (ui: React.ReactElement) => render(ui).container.firstElementChild as HTMLElement;

describe('screen sizes', () => {
  const css = readSource('responsive/responsive.css');

  it.each(['media', 'container'])('starts each size at its breakpoint token in @%s', (kind) => {
    const rules: string[][] = Array.from(css.matchAll(new RegExp(`@${kind} \\(width >= (\\d+px)\\) \\{\\s+\\.superui-responsive \\{\\s+--superui-at-(\\w+): ;\\s+--superui-at-(\\w+): initial;`, 'g')));
    const widths = Object.entries(breakpoints.breakpoint).filter(([size]) => size !== 'short');
    expect(rules.map(([, width, , size]) => [size, width])).toEqual(widths.map(([size, token]) => [size, token.$value]));
    expect(rules.map(([, , before]) => before)).toEqual(['base', ...rules.slice(0, -1).map((rule) => rule[3])]);
  });

  it('has exactly one size on at the start', () => {
    const start = css.slice(css.indexOf('.superui-responsive {'), css.indexOf('@media'));
    expect(start.match(/: initial;/g)).toHaveLength(1);
    expect(start.match(/: ;/g)).toHaveLength(5);
  });

  it('keeps a value until the next one, and the normal one before the first', () => {
    const stack = first(<Stack direction={{ medium: 'row', xlarge: 'column' }} gap={{ base: 'spacing-8', large: 'spacing-24' }} />);
    expect(stack).toHaveClass('superui-responsive');
    expect(bySize(stack, '--stack-direction')).toEqual(['column', 'column', 'row', 'row', 'column', 'column']);
    expect(bySize(stack, '--stack-gap')).toEqual([...Array(3).fill('var(--spacing-8)'), ...Array(3).fill('var(--spacing-24)')]);
  });

  it('leaves elements without sizes alone', () => {
    const box = first(<Box padding="spacing-8" />);
    expect(box.className).toBe('superui-box');
    expect(box.getAttribute('style')).toBe('--box-padding: var(--spacing-8);');
  });

  it('writes them on a server', () => {
    expect(renderToString(<Box padding={{ base: 'spacing-8', medium: 'spacing-16' }} />)).toContain('var(--superui-at-medium, var(--spacing-16))');
  });
});

describe('Box, Stack and Inline', () => {
  it('falls back to the other padding below the first size', () => {
    expect(bySize(first(<Box padding="spacing-8" paddingX={{ large: 'spacing-24' }} />), '--box-padding-x').slice(2, 4)).toEqual(['var(--box-padding, 0)', 'var(--spacing-24)']);
  });

  it('can be a container', () => {
    expect(first(<Box isContainer />)).toHaveClass('superui-box--container');
  });

  it('wraps by size', () => {
    expect(bySize(first(<Inline wrap={{ base: true, medium: false }} />), '--inline-wrap')).toEqual(['wrap', 'wrap', ...Array(4).fill('nowrap')]);
    expect(first(<Inline wrap />).getAttribute('style')).toBeNull();
  });

  it('keeps its values next to a style, and passes attributes on', () => {
    const style = { order: 2 };
    render(<><Box padding="spacing-8" style={style} id="a" data-testid="a" /><Stack gap="spacing-8" style={style} data-testid="b" /><Inline gap="spacing-8" style={style} data-testid="c" /><Grid gap="spacing-8" style={style} data-testid="d" /></>);
    for (const [id, name] of [['a', '--box-padding'], ['b', '--stack-gap'], ['c', '--inline-gap'], ['d', '--grid-gap']]) {
      expect(screen.getByTestId(id).style.order).toBe('2');
      expect(screen.getByTestId(id).style.getPropertyValue(name)).toBe('var(--spacing-8)');
    }
  });
});

describe('Grid', () => {
  it('reads the first names of the sizes the way it always did', () => {
    const old = first(<Grid columns={{ base: 1, sm: 2, md: 3, lg: 4, xl: 6 }} />);
    expect(bySize(old, '--grid-count')).toEqual(['1', '2', '2', '3', '4', '6']);
  });

  it('gives an item a span, a skip and a place', () => {
    const item = first(<GridItem span={{ medium: 4, xlarge: 'full' }} skip={2} order={{ medium: -1 }} as="section" className="own" />);
    expect(item.tagName).toBe('SECTION');
    expect(item).toHaveClass('superui-grid-item', 'own', 'superui-responsive');
    expect(bySize(item, '--grid-item-span')).toEqual(['1', '1', '4', '4', '12', '12']);
    expect(bySize(item, '--grid-item-column').slice(3, 5)).toEqual(['span var(--superui-grid-item-total)', '1 / -1']);
    expect(item.style.getPropertyValue('--grid-item-skip')).toBe('2');
    expect(bySize(item, '--grid-item-order')).toEqual(['0', '0', '-1', '-1', '-1', '-1']);
  });

  it('hides an item', () => {
    expect(bySize(first(<GridItem hide={{ base: true, medium: false }} />), '--grid-item-display')).toEqual(['none', 'none', 'block', 'block', 'block', 'block']);
    expect(first(<GridItem hide />).style.getPropertyValue('--grid-item-display')).toBe('none');
  });
});

describe('FlexGrid', () => {
  it('has even columns only when asked', () => {
    expect(first(<FlexGrid />).className).toBe('superui-flex-grid');
    expect(first(<FlexGrid gap="spacing-8" />)).toHaveClass('superui-flex-grid--even');
    expect(first(<FlexGrid gap="spacing-8" isLastRowFilled />)).not.toHaveClass('superui-flex-grid--columns', 'superui-flex-grid--filled');
    const grid = first(<FlexGrid columns={{ medium: 2 }} isLastRowFilled />);
    expect(grid).toHaveClass('superui-flex-grid--columns', 'superui-flex-grid--filled');
    expect(bySize(grid, '--superui-flex-grid-columns')).toEqual(['1', '1', '2', '2', '2', '2']);
  });

  it('takes a span by size', () => {
    expect(bySize(first(<FlexGridItem span={{ large: 6 }} />), '--superui-flex-grid-item-span')).toEqual(['12', '12', '12', '6', '6', '6']);
  });
});

describe('Layout', () => {
  it('has margins and a stacked sidebar only when asked', () => {
    expect(first(<Layout />).className).toBe('superui-layout');
    expect(first(<Layout margins="fixed" stackBelow="large" id="page" />)).toHaveClass('superui-layout--fixed', 'superui-layout--stack-below-large');
  });

  it('passes attributes to its parts', () => {
    render(<Layout><LayoutSidebar aria-label="Classes" /><LayoutContent id="main" /></Layout>);
    expect(screen.getByRole('complementary', { name: 'Classes' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });
});
