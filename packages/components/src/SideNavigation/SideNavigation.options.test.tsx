import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SideNavigation, type SideNavItem } from './SideNavigation';

const ITEMS: SideNavItem[] = [
  { itemId: 'home', title: 'Home', href: '/' },
  { itemId: 'projects', title: 'Projects', subNav: [{ itemId: 'website', title: 'Website', href: '/website', content: <><b>Website</b> for customers</> }] },
  { itemId: 'old', title: 'Old', href: '/old', disabled: true },
];
const branch = () => screen.getByRole('button', { name: 'Projects' });
afterEach(() => vi.restoreAllMocks());

describe('SideNavigation — branches', () => {
  it('opens a branch when its page becomes the current one', () => {
    const { rerender } = render(<SideNavigation items={ITEMS} activeItemId="home" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'false');
    rerender(<SideNavigation items={ITEMS} activeItemId="website" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Website for customers' })).toHaveAttribute('aria-current', 'page');
  });

  it('stays as people left it otherwise', async () => {
    const { rerender } = render(<SideNavigation items={ITEMS} activeItemId="website" />);
    await userEvent.click(branch());
    rerender(<SideNavigation items={[...ITEMS]} activeItemId="website" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(branch());
    rerender(<SideNavigation items={ITEMS} activeItemId="home" />);
    expect(branch()).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('SideNavigation — links', () => {
  it('uses the link of a router, but not for a disabled link', () => {
    const RouterLink = (props: React.ComponentProps<'a'>) => <a data-router {...props} />;
    render(<SideNavigation items={ITEMS} activeItemId="website" linkComponent={RouterLink} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: 'Website for customers' })).toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: 'Old' })).not.toHaveAttribute('data-router');
  });

  it('keeps the title as the name when collapsed', () => {
    render(<SideNavigation collapsed items={[{ itemId: 'website', title: 'Website', content: <b>Long text</b>, href: '/website' }]} />);
    expect(screen.getByRole('link', { name: 'Website' })).toBeInTheDocument();
  });
});

describe('SideNavigation — the current page in a group', () => {
  const items: SideNavItem[] = [
    { itemId: 'home', title: 'Home', icon: <svg /> },
    {
      itemId: 'projects',
      title: 'Projects',
      icon: <svg data-testid="outlined" />,
      activeIcon: <svg data-testid="filled" />,
      subNav: [{ itemId: 'europe', title: 'Europe', subNav: [{ itemId: 'website', title: 'Website' }] }],
    },
  ];
  const active = 'superui-side-navigation__item--active';

  it('marks the group in a collapsed menu, without saying that it is the page itself', () => {
    render(<SideNavigation collapsed items={items} activeItemId="website" />);
    expect(branch()).toHaveClass(active);
    expect(branch()).toHaveAttribute('aria-current', 'true');
    expect(screen.getByTestId('filled')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('leaves the mark to the page itself in an open group', () => {
    render(<SideNavigation items={items} activeItemId="website" />);
    expect(branch()).not.toHaveClass(active);
    expect(branch()).not.toHaveAttribute('aria-current');
    expect(screen.getByTestId('outlined')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Website' })).toHaveAttribute('aria-current', 'page');
  });

  it('marks the group while it is closed, and the page again when it opens', async () => {
    render(<SideNavigation items={items} activeItemId="website" />);
    await userEvent.click(branch());
    expect(branch()).toHaveClass(active);
    expect(branch()).toHaveAttribute('aria-current', 'true');
    expect(branch()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByTestId('filled')).toBeInTheDocument();
    await userEvent.click(branch());
    expect(branch()).not.toHaveClass(active);
    expect(branch()).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: 'Website' })).toHaveAttribute('aria-current', 'page');
  });

  it('marks only the closed group nearest to the page', async () => {
    render(<SideNavigation items={items} activeItemId="website" />);
    const inner = screen.getByRole('button', { name: 'Europe' });
    await userEvent.click(inner);
    expect(inner).toHaveAttribute('aria-current', 'true');
    expect(branch()).not.toHaveAttribute('aria-current');
  });

  it('marks no closed group without the current page', () => {
    render(<SideNavigation items={items} activeItemId="home" />);
    expect(branch()).not.toHaveClass(active);
    expect(branch()).not.toHaveAttribute('aria-current');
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

it('swaps the icon of the current item, if you give another', () => {
  const items = [
    { itemId: 'home', title: 'Home', icon: <svg data-testid="outlined" />, activeIcon: <svg data-testid="filled" /> },
    { itemId: 'files', title: 'Files', icon: <svg data-testid="files" /> },
  ];
  const { rerender } = render(<SideNavigation items={items} activeItemId="home" />);
  expect(screen.getByTestId('filled')).toBeInTheDocument();
  expect(screen.queryByTestId('outlined')).toBeNull();
  rerender(<SideNavigation items={items} activeItemId="files" />);
  expect(screen.getByTestId('outlined')).toBeInTheDocument();
  expect(screen.queryByTestId('filled')).toBeNull();
  expect(screen.getByTestId('files')).toBeInTheDocument();
});
