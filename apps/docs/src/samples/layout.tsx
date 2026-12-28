/* The live examples on the page of Layout. They are pictures, because a page has only one layout. */
import React from 'react';
import {
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSidebar,
  type LayoutProps,
} from '../../../../packages/components/src/Layout';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import ExamplePicture from '../components/ExamplePicture';
import './layout.css';

/** A small page. `isPhone` puts the sidebar above the content, as `stackBelow` does on a phone. */
export function SmallPage({
  isPhone = false,
  children,
  ...props
}: LayoutProps & { isPhone?: boolean }): React.ReactElement {
  return (
    <Layout className={`docs-layout-page${isPhone ? ' docs-layout-phone' : ''}`} {...props}>
      {children}
    </Layout>
  );
}

const PAGES = (
  <Stack gap="spacing-component-small">
    {['Projects', 'Reports', 'Settings'].map((page) => (
      <span key={page}>{page}</span>
    ))}
  </Stack>
);

export function App(): React.ReactElement {
  return (
    <ExamplePicture label="A page with a header, a list of pages at the side, the content and a footer.">
      <SmallPage stackBelow="large">
        <LayoutHeader>My app</LayoutHeader>
        <LayoutSidebar aria-label="Pages">{PAGES}</LayoutSidebar>
        <LayoutContent as="div">All projects</LayoutContent>
        <LayoutFooter>Terms and privacy</LayoutFooter>
      </SmallPage>
    </ExamplePicture>
  );
}

/** A page of a library: what people can filter by, and the books. */
export function Library({ isPhone = false }: { isPhone?: boolean }): React.ReactElement {
  return (
    <ExamplePicture
      label={
        isPhone
          ? 'A page on a phone. The filters stand above the books.'
          : 'A page on a wide screen. The filters stand beside the books.'
      }
    >
      <SmallPage isPhone={isPhone}>
        <LayoutHeader>City library</LayoutHeader>
        <LayoutSidebar aria-label="Filters">
          <Stack gap="spacing-component-small">
            <span>In stock</span>
            <span>For children</span>
          </Stack>
        </LayoutSidebar>
        <LayoutContent as="div">
          <Stack gap="spacing-component-medium">
            <Paragraph>Two rivers, by Ana Souza</Paragraph>
            <Paragraph>The long winter, by Omar Haddad</Paragraph>
            <Paragraph>Bread for everyone, by Mei Tanaka</Paragraph>
          </Stack>
        </LayoutContent>
        {!isPhone && <LayoutFooter>Open until 8 PM</LayoutFooter>}
      </SmallPage>
    </ExamplePicture>
  );
}
