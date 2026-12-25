import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { MessageCard } from './MessageCard';

describe('MessageCard options', () => {
  it('looks the same as before without them', () => {
    render(<MessageCard heading="Hi" buttonLabel="Go" />);
    expect(screen.getByRole('article').className).toBe('superui-message-card');
    expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('superui-message-card__button');
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it.each([['top', 'layout-top'], ['start', 'layout-side'], ['end', 'layout-trailing']] as const)('places the picture: %s', (imagePlacement, name) => {
    render(<MessageCard heading="Hi" image="/a.jpg" imageAlt="A bowl" imagePlacement={imagePlacement} focalPoint="top" />);
    expect(screen.getByRole('article')).toHaveClass(`superui-message-card--${name}`);
    expect(screen.getByRole('img', { name: 'A bowl' }).style.getPropertyValue('--superui-message-card-focal-point')).toBe('top');
  });

  it('is one link when the whole card can be pressed', () => {
    render(<MessageCard clickable href="/kiln" heading="Kiln opening" level={2} paragraph="Friday" />);
    expect(screen.getByRole('link', { name: 'Kiln opening' })).toHaveAttribute('href', '/kiln');
    expect(screen.getByRole('heading', { level: 2, name: 'Kiln opening' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('is one button without an address, and calls onClick once', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<MessageCard clickable heading="Kiln" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Kiln' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<MessageCard clickable heading="Kiln" buttonLabel="Book" buttonKind="primary" onClick={onClick} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('makes the button a link with href', () => {
    render(<MessageCard heading="Kiln" buttonLabel="Book" href="/book" />);
    expect(screen.getByRole('link', { name: 'Book' })).toHaveAttribute('href', '/book');
  });

  it('turns own colors around for the button', () => {
    render(<MessageCard heading="Clay" buttonLabel="Shop" colors={{ background: '#7a2e1d', text: '#fff4ec' }} />);
    expect(screen.getByRole('article').getAttribute('style')).toMatch(/background: #7a2e1d/);
    expect(screen.getByRole('button').getAttribute('style')).toMatch(/background: #fff4ec/);
  });

  it('passes axe, and renders on a server', async () => {
    const ui = <MessageCard clickable href="/a" image="/a.jpg" imagePlacement="end" heading="Kiln" paragraph="Friday" />;
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('href="/a"');
  });
});
