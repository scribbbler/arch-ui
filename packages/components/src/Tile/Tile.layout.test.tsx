import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Tile } from './Tile';
import { TileGroup } from '../TileGroup';

describe('Tile layout and own state', () => {
  it('keeps its state with defaultSelected, and only then', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Tile key="a" defaultSelected onChange={onChange}>Remind me</Tile>);
    const tile = () => screen.getByRole('button');
    expect(tile()).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(tile());
    expect(tile()).toHaveAttribute('aria-pressed', 'false');
    expect(onChange).toHaveBeenLastCalledWith(false);
    rerender(<Tile key="b" onChange={onChange}>Remind me</Tile>);
    await userEvent.click(tile());
    expect(tile()).toHaveAttribute('aria-pressed', 'false');
    rerender(<Tile key="c" selected defaultSelected={false} onChange={onChange}>Remind me</Tile>);
    await userEvent.click(tile());
    expect(tile()).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows content at the end, before the mark, and reads it with the label', async () => {
    const { container } = render(
      <TileGroup legend="Class"><Tile value="raku" label="Raku" endContent="New" mediaPlacement="cover" media={<img src="data:," alt="" />} align="center" /></TileGroup>
    );
    expect(screen.getByRole('radio')).toHaveAccessibleName('Raku New');
    expect(screen.getByText('New').nextElementSibling).toHaveClass('superui-tile__mark');
    expect(container.querySelector('.superui-tile')).toHaveClass('superui-tile--media-cover', 'superui-tile--align-center');
    expect(await axe(container)).toHaveNoViolations();
  });
});
