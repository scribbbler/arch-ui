import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import { FullscreenIcon } from '@superuikit/icons/FullscreenIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SectionHeading } from '../../../../packages/components/src/SectionHeading';
import { Stack } from '../../../../packages/components/src/Stack';
import ExampleCode from './ExampleCode';
import { type ExampleId, getExample } from './exampleData';
import { ExampleWindow } from './ExampleSite';
import SiteFile from './SiteFile';
import SiteFooter from './SiteFooter';
import './Examples.css';

export interface ExamplePageProps {
  id: ExampleId;
  /** What to try, and what is not real. */
  children: React.ReactNode;
}

/** The page of one example: the example itself, the components it uses, and its code. */
export default function ExamplePage({ id, children }: ExamplePageProps): React.ReactElement {
  const { title, description, components } = getExample(id);
  const baseUrl = useBaseUrl('/');
  return (
    <Layout title={`${title} example`} description={description}>
      <main className="docs-examples">
        <Stack gap="spacing-layout-section-gap">
          <Stack gap="spacing-layout-content-gap">
            <Inline justify="space-between" align="end" gap="spacing-component-large">
              <div className="docs-examples__text">
                <Stack gap="spacing-component-medium">
                  <Heading size="xlarge">{title}</Heading>
                  <Paragraph size="large">{description}</Paragraph>
                  <Paragraph color="color-text-subtle">{children}</Paragraph>
                </Stack>
              </div>
              <Button as={Link} to={`/examples/${id}/full-screen/`} startEnhancer={<FullscreenIcon />}>
                Full screen
              </Button>
            </Inline>
            <ExampleWindow id={id} isPhone={id === 'mobile-app'} />
          </Stack>

          <Stack as="section" aria-labelledby="components" gap="spacing-component-large">
            <SectionHeading titleId="components" title="Components" description={`${components.length} components of Super UI are in this example.`} />
            <Inline as="ul" className="docs-examples__list" gap="spacing-component-small">
              {components.map(({ name, url, file = '' }) => (
                <li key={name}>
                  {url ? (
                    <Button as={Link} to={url} kind="secondary" size="small">
                      {name}
                    </Button>
                  ) : (
                    <Button as="a" href={`${baseUrl}${file.slice(1)}`} kind="secondary" size="small">
                      {name}
                    </Button>
                  )}
                </li>
              ))}
            </Inline>
          </Stack>

          <Stack as="section" aria-labelledby="code" gap="spacing-component-large">
            <SectionHeading titleId="code" title="Code" />
            <Paragraph>
              Read it here file by file, or give your AI agent <SiteFile to={`/llms/examples/${id}.txt`}>all of it in one file</SiteFile>.
            </Paragraph>
            <div>
              <ExampleCode id={id} />
            </div>
          </Stack>
        </Stack>
        <SiteFooter />
      </main>
    </Layout>
  );
}
