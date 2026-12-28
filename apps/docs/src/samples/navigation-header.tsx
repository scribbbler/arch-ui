/* The live examples on the page of Navigation header, and the drawings in src/pairs. The pairs are also
   read outside the site, so nothing here can come from Docusaurus. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { HeaderNavigation, HeaderNavigationLeft, HeaderNavigationRight } from '../../../../packages/components/src/HeaderNavigation';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

type HeaderProps = {
  name: string;
  links: string[];
  button?: string;
  /** The link of the page people are on. */
  current?: string;
};

/** A header with a name at the start, and links at the end. */
export const Header = ({ name, links, button, current }: HeaderProps) => (
  <HeaderNavigation aria-label={`${name}, example`}>
    <HeaderNavigationLeft>
      <Label>{name}</Label>
    </HeaderNavigationLeft>
    <HeaderNavigationRight>
      {links.map((link) => (
        <a key={link} href={`#${link.toLowerCase().replaceAll(' ', '-')}`} aria-current={link === current ? 'page' : undefined}>
          {link === current ? <strong>{link}</strong> : link}
        </a>
      ))}
      {button && <Button size="small">{button}</Button>}
    </HeaderNavigationRight>
  </HeaderNavigation>
);

export const SmallHeader = () => <Header name="My app" links={['Projects']} button="Sign in" />;

const PAGES = {
  Home: 'A quiet place to read, open every day.',
  Books: 'Four thousand books, and a chair by the window.',
  Hours: 'From nine to six. On Friday until eight.',
};

type PageName = keyof typeof PAGES;

/** Three pages with the same header. The name goes home. */
export function LibrarySite(): React.ReactElement {
  const [page, setPage] = useState<PageName>('Books');
  const link = (to: PageName, words: string) => (
    <Button key={to} kind="tertiary" size="small" aria-current={page === to ? 'page' : undefined} onClick={() => setPage(to)}>
      {page === to && to !== 'Home' ? <strong>{words}</strong> : words}
    </Button>
  );
  return (
    <Stack gap="spacing-component-large">
      <HeaderNavigation aria-label="Library">
        <HeaderNavigationLeft>{link('Home', 'Lake Library')}</HeaderNavigationLeft>
        <HeaderNavigationRight>
          {link('Books', 'Books')}
          {link('Hours', 'Hours')}
        </HeaderNavigationRight>
      </HeaderNavigation>
      <Stack gap="spacing-component-small">
        <Label size="large">{page === 'Home' ? 'Lake Library' : page}</Label>
        <Paragraph>{PAGES[page]}</Paragraph>
      </Stack>
    </Stack>
  );
}
