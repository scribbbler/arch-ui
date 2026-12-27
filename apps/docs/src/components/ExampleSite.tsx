import React, { useEffect } from 'react';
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

/**
 * The title of a page that is only an example, without the menus of this site.
 *
 * AppProvider sets its accent and density on the `html` element, but only once the app runs. A page
 * that comes ready from a server shows before that, in black. So `isApp` writes them there too.
 */
export function ExampleHead({ id, isApp = false }: { id: ExampleId; isApp?: boolean }) {
  const { siteConfig } = useDocusaurusContext();
  const { accent, density } = getExample(id).look;

  /* AppProvider puts back what it found here when people leave, which would keep the look of the
     example on the rest of the site. React cleans up in the order of the page, so with `isApp`
     this goes after the app, and has the last word. */
  useEffect(() => {
    if (!isApp) return undefined;
    return () => {
      delete document.documentElement.dataset.accent;
      delete document.documentElement.dataset.density;
    };
  }, [isApp]);

  return (
    <Head>
      {isApp && <html data-accent={accent} {...(density && { 'data-density': density })} />}
      <title>{`${business.name}: ${getExample(id).title.toLowerCase()} example | ${siteConfig.title}`}</title>
      <meta name="robots" content="noindex" />
    </Head>
  );
}

/** The line above an example that fills the screen. It says that it's a demo, and leads back. */
export function DemoBar({ id }: { id: ExampleId }) {
  return (
    <AppProvider density="compact" applyToRoot={false}>
      <Box as="aside" aria-label="About this demo" background="color-surface-sunken" paddingX="spacing-component-large" paddingY="spacing-component-small">
        <Inline justify="space-between" gap="spacing-component-small">
          <Paragraph size="small">Demo. {business.name} is made up.</Paragraph>
          <Button as={Link} to={getExample(id).url} kind="tertiary" size="xsmall" startEnhancer={<ArrowBackIcon />}>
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
