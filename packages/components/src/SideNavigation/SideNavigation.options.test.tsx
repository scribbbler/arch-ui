import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SideNavigation, type SideNavItem } from './SideNavigation';

const ITEMS: SideNavItem[] = [
  { itemId: 'home', title: 'Home', href: '/' },
  { itemId: 'classes', title: 'Classes', subNav: [{ itemId: 'raku', title: 'Raku', href: '/raku', content: <><b>Raku</b> for beginners</> }] },
  { itemId: 'old', title: 'Old', href: '/old', disabled: true },
];
const branch = () => screen.getByRole('button', { name: 'Classes' });
afterEach(() => vi.restoreAllMocks());

describe('SideNavigation — branches', () => {
  it('opens a branch when its page becomes the current one', () => {
    const { rerender } = render(<SideNavigation items={ITEMS} activeItemId="home" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'false');
    rerender(<SideNavigation items={ITEMS} activeItemId="raku" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Raku for beginners' })).toHaveAttribute('aria-current', 'page');
  });

  it('stays as people left it otherwise', async () => {
    const { rerender } = render(<SideNavigation items={ITEMS} activeItemId="raku" />);
    await userEvent.click(branch());
    rerender(<SideNavigation items={[...ITEMS]} activeItemId="raku" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(branch());
    rerender(<SideNavigation items={ITEMS} activeItemId="home" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('SideNavigation — links', () => {
  it('uses the link of a router, but not for a disabled link', () => {
    const RouterLink = (props: React.ComponentProps<'a'>) => <a data-router {...props} />;
    render(<SideNavigation items={ITEMS} activeItemId="raku" linkComponent={RouterLink} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: 'Raku for beginners' })).toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: 'Old' })).not.toHaveAttribute('data-router');
  });

  it('keeps the title as the name when collapsed', () => {
    render(<SideNavigation collapsed items={[{ itemId: 'raku', title: 'Raku', content: <b>Long text</b>, href: '/raku' }]} />);
    expect(screen.getByRole('link', { name: 'Raku' })).toBeInTheDocument();
  });
});

it('scrolls a long menu to the current page', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return (this.tagName === 'UL' ? { top: 0, bottom: 300, height: 300 } : { top: 900, bottom: 940, height: 40 }) as DOMRect;
  });
  render(<SideNavigation items={ITEMS} activeItemId="home" />);
  expect(screen.getAllByRole('list')[0].scrollTop).toBe(770);
});

it('lets the browser skip items out of view in a long menu only', () => {
  const { container, rerender } = render(<SideNavigation items={ITEMS} />);
  expect(container.firstChild).not.toHaveClass('superui-side-navigation--long');
  rerender(<SideNavigation items={Array.from({ length: 50 }, (_, index) => ({ itemId: `${index}`, title: `${index}` }))} />);
  expect(container.firstChild).toHaveClass('superui-side-navigation--long');
});
