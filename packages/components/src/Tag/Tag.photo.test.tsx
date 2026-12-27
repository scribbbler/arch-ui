import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Tag } from './Tag';

const resolveStyle = createStyleResolver(['Tag/Tag.css']);
const root = () => screen.getByText(/Draft|Sold/).closest('.superui-tag') as HTMLElement;

describe('Tag on a photo, after the label and with a width', () => {
  it('has a shadow and the strongest text on a photo', () => {
    render(<Tag isOnPhoto>Draft</Tag>);
    expect(resolveStyle(root(), 'box-shadow')).toBe('var(--shadow-component-medium)');
    expect(resolveStyle(root(), 'background-color')).toBe('var(--tag-bg-on-photo)');
    expect(resolveStyle(root(), 'color')).toBe('var(--tag-text-on-photo)');
  });

  it('keeps the color of the other kinds, and of a strong one', () => {
    const { rerender } = render(<Tag isOnPhoto variant="danger" emphasis="strong">Sold out</Tag>);
    expect(resolveStyle(root(), 'background-color')).toBe('var(--tag-bg-danger-strong)');
    rerender(<Tag isOnPhoto emphasis="strong">Sold out</Tag>);
    expect(resolveStyle(root(), 'background-color')).toBe('var(--tag-bg-neutral-strong)');
  });

  it('puts an icon after the label, and not in its name', () => {
    render(<Tag clickable endIcon={<svg><title>Arrow</title></svg>} onRemove={() => {}}>Draft</Tag>);
    const label = screen.getByText('Draft');
    expect(label.nextElementSibling).toHaveClass('superui-tag__icon');
    expect(screen.getByRole('button', { name: 'Draft' })).toBeInTheDocument();
  });

  it('takes a longest width, and keeps the whole text in reach', () => {
    // eslint-disable-next-line superui/no-inline-style -- checks that a style of your own is kept
    render(<Tag maxWidth="6rem" style={{ order: 2 }}>Draft of the yearly report</Tag>);
    expect((root() as HTMLElement).style.getPropertyValue('--superui-tag-max-width')).toBe('6rem');
    expect((root() as HTMLElement).style.order).toBe('2');
    expect(screen.getByText(/Draft/)).toHaveAttribute('title', 'Draft of the yearly report');
  });

  /* The edge lies on the fill, and the tag on a black picture. */
  it.each([
    ['light', 'strong'], ['dark', 'soft'],
  ] as const)('stands out on black in %s mode', (theme, emphasis) => {
    const { rerender } = render(<Tag isOnPhoto emphasis={emphasis}>Draft</Tag>);
    const read = () => {
      const edge = resolveStyle(root(), 'border-color').replace(/currentcolor/i, resolveStyle(root(), 'color'));
      return contrast('#000000', [resolveStyle(root(), 'background-color'), edge], theme);
    };
    expect(read()).toBeGreaterThanOrEqual(3);
    rerender(<Tag isOnPhoto emphasis={emphasis} clickable isChecked>Draft</Tag>);
    expect(read()).toBeGreaterThanOrEqual(3);
    rerender(<Tag isOnPhoto variant="primary">Draft</Tag>);
    expect(read()).toBeGreaterThanOrEqual(3);
  });

  it('has that edge only on a photo, and not when it is disabled', () => {
    const { rerender } = render(<Tag emphasis="strong">Draft</Tag>);
    expect(resolveStyle(root(), 'border-color')).toBe('transparent');
    rerender(<Tag isOnPhoto emphasis="strong" disabled>Draft</Tag>);
    expect(resolveStyle(root(), 'border-color')).toBe('transparent');
  });
});
