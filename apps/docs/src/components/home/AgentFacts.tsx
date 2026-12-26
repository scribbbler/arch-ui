import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import agentExample from '@generated/super-ui-site/default/agent-example.json';
import { Box } from '../../../../../packages/components/src/Box';
import { Button, type ButtonProps } from '../../../../../packages/components/src/Button';
import { Grid } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Link } from '../../../../../packages/components/src/Link';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import HomeCard from './HomeCard';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';
import SiteLink from './SiteLink';

interface AgentExample {
  file: string;
  props: { name: string; line: string; values: string[] }[];
  do: string[];
  doNot: string[];
}

/** The build cuts these lines out of the file that agents get (see site/agent-example.js). */
const example = agentExample as AgentExample;

/** Whole lines of the file that agents get, under their heading. */
function FileLines({ title, lines }: { title: string; lines: string[] }) {
  return (
    <Stack gap="spacing-component-sm">
      <Paragraph size="small" isMono color="color-text-subtle">
        ## {title}
      </Paragraph>
      {lines.map((line) => (
        <Paragraph key={line} size="small" isMono>
          {line}
        </Paragraph>
      ))}
    </Stack>
  );
}

const FACTS = [
  {
    title: 'A list of everything',
    file: '/llms.txt',
    text: 'Every component, with one sentence about what it is for.',
  },
  {
    title: 'A file for each component',
    file: '/llms/Button.txt',
    text: 'The options that exist, when to use it, and what to avoid.',
  },
  {
    title: 'Every color and size',
    file: '/llms/tokens.txt',
    text: 'The names and values of all our tokens, in one file.',
  },
];

function Fact({ title, file, text }: (typeof FACTS)[number]) {
  return (
    <HomeCard>
      <Stack gap="spacing-component-sm">
        <Heading level={3} size="xsmall">
          {title}
        </Heading>
        <Paragraph>{text}</Paragraph>
        <Link href={useBaseUrl(file)}>{file.slice(1)}</Link>
      </Stack>
    </HomeCard>
  );
}

/** A real Button beside the real file about it. The choices come from the file. */
export default function AgentFacts(): React.ReactElement {
  const [chosen, setChosen] = useState<Record<string, string>>({ kind: 'primary', size: 'default' });
  return (
    <HomeSection
      id="agents"
      isGray
      title="AI agents"
      text="Your agent doesn’t have to guess. Every component comes with a file of facts it can read. We make those files from the code."
    >
      <Grid columns={{ base: 1, xlarge: 2 }} gap="spacing-layout-content-gap">
        <HomeCard>
          <Stack gap="spacing-component-xl">
            <Heading level={3} size="small">
              The component
            </Heading>
            <Box background="color-background-subtle" radius="radius-component-md" height="size-160">
              <div className="docs-home__middle">
                <Button {...(chosen as ButtonProps)}>Book a class</Button>
              </div>
            </Box>
            <Paragraph>These choices come from the file. Pick one, and the button has it.</Paragraph>
            {example.props.map(({ name, values }) => (
              <Stack key={name} gap="spacing-component-sm">
                <Label as="p" isMono>
                  {name}
                </Label>
                <Inline gap="spacing-component-sm" role="group" aria-label={name}>
                  {values.map((value) => (
                    <Tag
                      key={value}
                      clickable
                      size="medium"
                      isChecked={chosen[name] === value}
                      onClick={() => setChosen((current) => ({ ...current, [name]: value }))}
                    >
                      {value}
                    </Tag>
                  ))}
                </Inline>
              </Stack>
            ))}
          </Stack>
        </HomeCard>
        <HomeCard>
          <Stack gap="spacing-component-xl">
            <Stack gap="spacing-component-xs">
              <Heading level={3} size="small">
                What the agent reads
              </Heading>
              <Paragraph color="color-text-subtle">A part of {example.file}</Paragraph>
            </Stack>
            <FileLines title="Props" lines={example.props.map(({ line }) => line)} />
            <FileLines title="Do" lines={example.do} />
            <FileLines title="Do not" lines={example.doNot} />
          </Stack>
        </HomeCard>
      </Grid>
      <Grid columns={{ base: 1, large: 3 }} gap="spacing-layout-content-gap">
        {FACTS.map((fact) => (
          <Fact key={fact.file} {...fact} />
        ))}
      </Grid>
      <Inline gap="spacing-component-xl">
        <LinkButton to="/get-started/ai-agents" size="large">
          Agent usage
        </LinkButton>
        <Paragraph>
          An agent can still make mistakes. {/* A link in the accent color is hard to read on gray. */}
          <SiteLink to="/get-started/ai-agents#output-review" variant="subtle">
            Check its work
          </SiteLink>
        </Paragraph>
      </Inline>
    </HomeSection>
  );
}
