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

describe('Tile — the link of a router', () => {
  const RouterLink = (props: React.ComponentProps<'a'>) => <a data-router {...props} />;

  it('draws a tile with an address, but not a disabled one', () => {
    render(<><Tile label="Studio" href="/studio" linkComponent={RouterLink} /><Tile label="Closed" href="/closed" disabled linkComponent={RouterLink} /></>);
    expect(screen.getByRole('link', { name: 'Studio' })).toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: 'Studio' })).toHaveAttribute('href', '/studio');
    expect(screen.getByRole('link', { name: 'Closed' })).not.toHaveAttribute('data-router');
  });

  it('stops the router while it loads', async () => {
    const seen = vi.fn();
    const Router = ({ onClick, ...props }: React.ComponentProps<'a'>) => (
      <a {...props} onClick={(event) => { onClick?.(event); seen(event.defaultPrevented); event.preventDefault(); }} />
    );
    render(<Tile label="Studio" href="/studio" loading linkComponent={Router} />);
    await userEvent.click(screen.getByRole('link'));
    expect(seen).toHaveBeenCalledWith(true);
  });
});
