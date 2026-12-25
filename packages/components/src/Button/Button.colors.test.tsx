import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver, type State } from '../test-utils/cascade';
import { Button } from './Button';

const button = () => screen.getByRole('button');
const files = ['own-colors/ownColors.css', 'Button/Button.css'];

afterEach(() => vi.restoreAllMocks());

describe('Button — on and off', () => {
  it('says that it is off, not only that it is on', () => {
    const { rerender } = render(<Button isSelected={false}>Remind me</Button>);
    expect(button()).toHaveAttribute('aria-pressed', 'false');
    rerender(<Button isSelected>Remind me</Button>);
    expect(button()).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the aria-pressed it is given', () => {
    render(<Button aria-pressed={false}>Remind me</Button>);
    expect(button()).toHaveAttribute('aria-pressed', 'false');
  });

  it('says nothing about it on a plain button', () => {
    render(<Button>Save</Button>);
    expect(button()).not.toHaveAttribute('aria-pressed');
  });
});

describe.each([files, [...files].reverse()])('Button — colors, with %s first', (...order) => {
  const getStyle = createStyleResolver(order);

  it.each(['primary', 'secondary', 'tertiary', 'dangerSecondary', 'minimal'] as const)(
    'wins over the colors of %s in every state',
    (kind) => {
      render(<Button kind={kind} colors={{ background: '#7A3B2E', text: '#FFFFFF' }}>Glaze</Button>);
      const states: State[][] = [[], ['hover'], ['hover', 'active'], ['focus-visible']];
      for (const state of states) {
        expect(getStyle(button(), 'background-color', state)).toBe('var(--superui-own-background)');
        expect(getStyle(button(), 'color', state)).toBe('var(--superui-own-text)');
      }
      expect(button().style.getPropertyValue('--superui-own-background')).toBe('#7A3B2E');
      expect(button().style.getPropertyValue('--superui-own-text')).toBe('#FFFFFF');
    }
  );

  it('still looks disabled', () => {
    render(<Button disabled colors={{ background: '#7A3B2E', text: '#FFFFFF' }}>Glaze</Button>);
    expect(getStyle(button(), 'background-color')).toBe('var(--color-background-disabled)');
    expect(getStyle(button(), 'color')).toBe('var(--color-text-disabled)');
  });
});

describe('Button — own colors', () => {
  it('keeps the ref and the style it is given', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const style = { order: 2 };
    render(<Button ref={ref} style={style} colors={{ background: '#000000', text: '#FFFFFF' }}>Glaze</Button>);
    expect(ref.current).toBe(button());
    expect(button().style.order).toBe('2');
  });

  it('warns once when the text is hard to read, and reads tokens too', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const style = { '--glaze': '#DDDDDD' } as React.CSSProperties;
    const pale = <Button style={style} colors={{ background: 'var(--glaze)', text: '#FFFFFF' }}>Glaze</Button>;
    render(<>{pale}{pale}</>);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('1.4:1');
  });

  it('is quiet when the text can be read, or the color is one it cannot check', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(<Button colors={{ background: '#7A3B2E', text: '#FFFFFF' }}>Glaze</Button>);
    render(<Button colors={{ background: 'papayawhip', text: 'white' }}>Glaze</Button>);
    expect(warn).not.toHaveBeenCalled();
  });

  it('is written into the HTML on a server', () => {
    const html = renderToString(<Button colors={{ background: '#7A3B2E', text: '#FFFFFF' }}>Glaze</Button>);
    expect(html).toContain('--superui-own-background:#7A3B2E');
  });
});

describe('Button — on a photo', () => {
  const getStyle = createStyleResolver(files);

  it.each(['tertiary', 'minimal', 'dangerTertiary'] as const)('gives %s a solid background', (kind) => {
    render(<Button kind={kind} hasBackground>Share</Button>);
    expect(getStyle(button(), 'background-color')).toBe('var(--color-background-default)');
    expect(getStyle(button(), 'box-shadow')).toBe('var(--shadow-component-md)');
  });

  it('keeps the fill of the others', () => {
    render(<Button hasBackground>Share</Button>);
    expect(getStyle(button(), 'background-color')).toBe('var(--color-action-primary)');
  });

  it('gets a second gap around the focus ring', () => {
    render(<Button hasBackground kind="tertiary">Share</Button>);
    expect(getStyle(button(), 'box-shadow', ['focus-visible'])).toContain('var(--color-background-default)');
  });

  it('passes axe', async () => {
    const { container } = render(<Button hasBackground kind="tertiary">Share</Button>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
