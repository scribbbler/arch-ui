import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Tag } from './Tag';

afterEach(() => vi.restoreAllMocks());

const ownStyle = { order: 2 };

describe('Tag looks', () => {
  it('is small unless you say otherwise', () => {
    render(<><Tag data-testid="a">A</Tag><Tag data-testid="b" size="xsmall">B</Tag><Tag data-testid="c" size="large">C</Tag></>);
    expect(screen.getByTestId('a')).toHaveClass('superui-tag--small');
    expect(screen.getByTestId('b')).toHaveClass('superui-tag--xsmall');
    expect(screen.getByTestId('c')).toHaveClass('superui-tag--large');
  });

  it.each(['neutral', 'info', 'success', 'warning', 'danger'] as const)('has a strong %s', (variant) => {
    const getStyle = createStyleResolver(['Tag/Tag.css']);
    render(<Tag data-testid="t" variant={variant} emphasis="strong">A</Tag>);
    expect(getStyle(screen.getByTestId('t'), 'background-color')).toBe(`var(--tag-bg-${variant}-strong)`);
    expect(getStyle(screen.getByTestId('t'), 'color')).toBe(`var(--tag-text-${variant}-strong)`);
  });

  it('looks disabled, whatever its emphasis', () => {
    const getStyle = createStyleResolver(['Tag/Tag.css']);
    render(<Tag data-testid="t" variant="danger" emphasis="strong" disabled>A</Tag>);
    expect(getStyle(screen.getByTestId('t'), 'color')).toContain('disabled');
  });

  it('takes own colors, next to a style of yours', () => {
    render(<Tag data-testid="t" emphasis="strong" colors={{ background: '#7a2e1d', text: '#ffffff' }} style={ownStyle}>A</Tag>);
    const tag = screen.getByTestId('t');
    expect(tag).toHaveClass('superui-own-colors');
    expect(tag).not.toHaveClass('superui-tag--strong');
    expect(tag.style.order).toBe('2');
    expect(tag.getAttribute('style')).toContain('#7a2e1d');
  });

  it('keeps the ref when it checks the colors', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<Tag ref={ref} colors={{ background: '#000000', text: '#ffffff' }}>A</Tag>);
    expect(ref.current).toHaveClass('superui-tag');
  });

  it('takes other words for the close button', () => {
    render(<><Tag onRemove={() => {}} labels={{ remove: (t) => `Quitar ${t}`.trim() }}>Draft</Tag><Tag onRemove={() => {}}><b>Bold</b></Tag></>);
    expect(screen.getByRole('button', { name: 'Quitar Draft' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });
});
