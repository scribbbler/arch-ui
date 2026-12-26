import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Tag } from './Tag';

const resolveStyle = createStyleResolver(['Tag/Tag.css']);
const root = () => screen.getByText(/Raku|Sold/).closest('.superui-tag') as HTMLElement;

describe('Tag on a photo, after the label and with a width', () => {
  it('has a shadow and the strongest text on a photo', () => {
    render(<Tag isOnPhoto>Raku</Tag>);
    expect(resolveStyle(root(), 'box-shadow')).toBe('var(--shadow-component-md)');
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
    render(<Tag clickable endIcon={<svg><title>Arrow</title></svg>} onRemove={() => {}}>Raku</Tag>);
    const label = screen.getByText('Raku');
    expect(label.nextElementSibling).toHaveClass('superui-tag__icon');
    expect(screen.getByRole('button', { name: 'Raku' })).toBeInTheDocument();
  });

  it('takes a longest width, and keeps the whole text in reach', () => {
    // eslint-disable-next-line superui/no-inline-style -- checks that a style of your own is kept
    render(<Tag maxWidth="6rem" style={{ order: 2 }}>Raku with a crackle glaze</Tag>);
    expect((root() as HTMLElement).style.getPropertyValue('--superui-tag-max-width')).toBe('6rem');
    expect((root() as HTMLElement).style.order).toBe('2');
    expect(screen.getByText(/Raku/)).toHaveAttribute('title', 'Raku with a crackle glaze');
  });
});
