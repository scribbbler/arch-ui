import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import { Button } from '../../../../../packages/components/src/Button';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import { type Example, type ExampleId, exampleList } from '../../components/exampleData';
import SiteFooter from '../../components/SiteFooter';
import business from '../../examples/travel/business.json';
import '../../components/Examples.css';

const description = `One made-up travel business, ${business.name}, shown as a website, a mobile app and a dashboard. All three are built with Super UI.`;

/** Pictures of the examples themselves, so that this page stays light. */
function Preview({ id, title, description: text, url }: Example) {
  const pictures: Record<ExampleId, { src: string; width: number; height: number }> = {
    website: { src: useBaseUrl('/img/examples/website.webp'), width: 1280, height: 800 },
    dashboard: { src: useBaseUrl('/img/examples/dashboard.webp'), width: 1280, height: 800 },
    'mobile-app': { src: useBaseUrl('/img/examples/mobile-app.webp'), width: 1280, height: 800 },
  };
  return (
    <Stack as="article" gap="spacing-component-large">
      <Link to={url} className="docs-examples__picture" aria-hidden="true" tabIndex={-1}>
        <img {...pictures[id]} alt="" loading={id === 'website' ? 'eager' : 'lazy'} />
      </Link>
      <Stack gap="spacing-component-small">
        <Heading level={2} size="medium">
          {title}
        </Heading>
        <Paragraph>{text}</Paragraph>
      </Stack>
      <Inline gap="spacing-component-small">
        <Button as={Link} to={url} aria-label={`Open the ${title.toLowerCase()} example`}>
          Open example
        </Button>
        <Button as={Link} to={`${url}full-screen/`} kind="secondary" aria-label={`Open the ${title.toLowerCase()} example full screen`}>
          Full screen
        </Button>
      </Inline>
    </Stack>
  );
}

export default function Examples(): React.ReactElement {
  return (
    <Layout title="Examples" description={description}>
      <main className="docs-examples">
        <Stack gap="spacing-layout-section-gap">
          <div className="docs-examples__text">
            <Stack gap="spacing-component-medium">
              <Heading size="xlarge">Examples</Heading>
              <Paragraph size="large">{description}</Paragraph>
            </Stack>
          </div>
          <Grid columns={{ base: 1, large: 2 }} colGap="spacing-component-xlarge" rowGap="spacing-layout-section-gap">
            {exampleList.map((example, i) => (
              <GridItem key={example.id} span={{ base: 1, large: i === 0 ? 2 : 1 }}>
                <Preview {...example} />
              </GridItem>
            ))}
          </Grid>
        </Stack>
        <SiteFooter />
      </main>
    </Layout>
  );
}
