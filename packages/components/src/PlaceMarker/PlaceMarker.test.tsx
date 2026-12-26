import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { PlaceMarker } from './PlaceMarker';

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement;

describe('PlaceMarker', () => {
  it('shows and says its name', () => {
    render(<PlaceMarker name="Flower shop" />);
    expect(screen.getByText('Flower shop')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName('Flower shop');
  });

  it('says its name when it does not show it', () => {
    render(<PlaceMarker name="Flower shop" showName={false} />);
    expect(screen.queryByText('Flower shop')).toBeNull();
    expect(screen.getByRole('img')).toHaveAccessibleName('Flower shop');
  });

  it('says that an entrance is one, in your words', () => {
    const { rerender } = render(<PlaceMarker kind="entrance" name="North door" />);
    expect(screen.getByRole('img')).toHaveAccessibleName('North door, entrance');
    rerender(<PlaceMarker kind="entrance" name="Noord" labels={{ entrance: (name) => `Ingang ${name}` }} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Ingang Noord');
  });

  it.each(['small', 'medium', 'large'] as const)('has the size %s, and only a small one has no icon', (size) => {
    const { container } = render(<PlaceMarker name="Café" size={size} icon={<svg data-testid="icon" />} />);
    expect(root(container)).toHaveClass(`superui-place-marker--${size}`);
    expect(screen.queryAllByTestId('icon')).toHaveLength(size === 'small' ? 0 : 1);
  });

  it.each(['top', 'bottom', 'start', 'end'] as const)('puts the name at the %s', (namePlacement) => {
    render(<PlaceMarker name="Café" namePlacement={namePlacement} />);
    expect(screen.getByText('Café').closest('.superui-map-text')).toHaveClass(`superui-map-text--${namePlacement}`);
  });

  it('is a button that says if it is chosen', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<PlaceMarker name="Café" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Café' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.tab();
    await userEvent.keyboard('{Enter} ');
    expect(onClick).toHaveBeenCalledTimes(2);
    rerender(<PlaceMarker name="Café" onClick={onClick} isSelected />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('puts its middle on its position, and passes ref and className', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<PlaceMarker ref={ref} name="Café" className="mine" position={{ x: 30, y: 40 }} />);
    expect(ref.current).toBe(root(container));
    expect(ref.current).toHaveClass('mine', 'superui-map-placed');
    expect(ref.current?.style.getPropertyValue('--superui-map-x')).toBe('30px');
  });

  it('renders on the server and has no accessibility problems', async () => {
    expect(renderToString(<PlaceMarker name="Café" />)).toContain('Café');
    const { container } = render(<><PlaceMarker name="Café" /><PlaceMarker kind="entrance" name="Door" onClick={() => {}} /></>);
    expect((await axe(container)).violations).toEqual([]);
  });
});
