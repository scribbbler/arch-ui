/* The live examples on the page of Top navigation. */
import React, { useState } from 'react';
import { AppNavBar, type AppNavBarProps, type NavItem } from '../../../../packages/components/src/AppNavBar';

const ITEMS: NavItem[] = [
  { label: 'Home', href: '#home', active: true },
  {
    label: 'Projects',
    items: [
      { label: 'Website', href: '#website', description: 'Pages, blog and shop' },
      { label: 'Yearly report', href: '#report', description: 'Numbers from last year' },
    ],
  },
  { label: 'People', href: '#people' },
];

export const PERSON = { name: 'Ada Reed', items: [{ label: 'Your account' }, { label: 'Sign out' }] };

/** The name is for screen readers. Every bar on the page has another one. */
export function Bar({ name, ...props }: AppNavBarProps & { name: string }): React.ReactElement {
  return <AppNavBar aria-label={name} title="My app" hasPhoneMenu items={ITEMS} {...props} />;
}

const MUSEUM: { label: string; pages?: string[] }[] = [
  { label: 'Visit' },
  { label: 'Exhibitions', pages: ['On now', 'Next month'] },
  { label: 'Collection' },
  { label: 'Shop' },
];

/** A bar that follows what people press. */
export function Museum({ name }: { name: string }): React.ReactElement {
  const [page, setPage] = useState('On now');
  const makeItem = (label: string): NavItem => ({ label, active: page === label, onClick: () => setPage(label) });
  return (
    <AppNavBar
      aria-label={name}
      title="City Museum"
      hasPhoneMenu
      items={MUSEUM.map(({ label, pages }) => (pages ? { label, items: pages.map(makeItem) } : makeItem(label)))}
    />
  );
}
