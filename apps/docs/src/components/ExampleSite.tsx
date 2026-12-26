import React from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { AppProvider } from '../../../../packages/components/src/AppProvider';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { VisuallyHidden } from '../../../../packages/components/src/VisuallyHidden';
import business from '../examples/travel/business.json';
import { type ExampleId, getExample } from './exampleData';
import './ExampleSite.css';

/** The title of a page that is only an example, without the menus of this site. */
export function ExampleHead({ id }: { id: ExampleId }) {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Head>
      <title>{`${business.name}: ${getExample(id).title.toLowerCase()} example | ${siteConfig.title}`}</title>
      <meta name="robots" content="noindex" />
    </Head>
  );
}

/** The line above an example that fills the screen. It says that it's a demo, and leads back. */
export function DemoBar({ id }: { id: ExampleId }) {
  return (
    <AppProvider density="compact">
      <Box as="aside" aria-label="About this demo" background="color-surface-sunken" paddingX="spacing-component-lg" paddingY="spacing-component-sm">
        <Inline justify="space-between" gap="spacing-component-sm">
          <Paragraph size="small">Demo. {business.name} is made up.</Paragraph>
          <Button as={Link} to={getExample(id).url} kind="tertiary" size="mini" startEnhancer={<ArrowBackIcon />}>
            Back to Super UI
          </Button>
        </Inline>
      </Box>
    </AppProvider>
  );
}

/** Fills the screen with the window of an example, for the examples that need a height of their own. */
export function ExampleScreen({ id, isPhone }: { id: ExampleId; isPhone?: boolean }) {
  return (
    <div className="docs-example-screen">
      <ExampleHead id={id} />
      <DemoBar id={id} />
      <main>
        <VisuallyHidden as="h1">{getExample(id).title} example</VisuallyHidden>
        <ExampleWindow id={id} isPhone={isPhone} />
      </main>
    </div>
  );
}

/** An example in a window of its own, so that it fits the size of the window and not of the page. */
export function ExampleWindow({ id, isPhone = false }: { id: ExampleId; isPhone?: boolean }) {
  const { title } = getExample(id);
  return (
    <div className={`docs-example-window ${isPhone ? 'docs-example-window--phone' : ''}`}>
      <iframe src={useBaseUrl(`/examples/${id}/app/`)} title={`${business.name}: ${title.toLowerCase()} example`} />
    </div>
  );
}
