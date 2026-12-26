import React, { useEffect, useState } from 'react';
import { Alert } from '../../../../../packages/components/src/Alert';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Checkbox } from '../../../../../packages/components/src/Checkbox';
import { FormControl, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../../packages/components/src/ProgressBar';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import HomeCard from './HomeCard';
import { homeData } from './homeData';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';

const KEYS: Record<string, string> = { ' ': 'Space', Control: 'Ctrl', Meta: 'Command' };

/** The name of what people are on, and what kind of thing it is. */
function describe(target: HTMLElement) {
  if (!(target instanceof HTMLInputElement)) return `${target.innerText}, a button`;
  const name = target.labels?.[0]?.innerText ?? '';
  if (target.type === 'text') return `${name}, a text field`;
  return `${name}, ${target.getAttribute('role') === 'switch' ? 'a switch' : 'a checkbox'}`;
}

/** A few parts to go through with the keyboard. It says which key was pressed, and where people are. */
function KeyboardSample() {
  const [key, setKey] = useState('None yet');
  const [place, setPlace] = useState('Nothing yet');
  return (
    <Stack gap="spacing-component-xl">
      <Stack
        gap="spacing-component-lg"
        role="group"
        aria-label="Keyboard example"
        onKeyDown={(event: React.KeyboardEvent) => setKey(KEYS[event.key] ?? event.key)}
        onFocus={(event: React.FocusEvent<HTMLElement>) => setPlace(describe(event.target))}
      >
        <FormControl>
          <FormLabel>Name</FormLabel>
          <Input type="text" autoComplete="off" />
        </FormControl>
        <Checkbox>Send me news</Checkbox>
        <Toggle>Dark mode</Toggle>
        <Inline gap="spacing-component-md">
          <Button>Save</Button>
          <Button kind="secondary">Cancel</Button>
        </Inline>
      </Stack>
      <Box background="color-background-subtle" radius="radius-component-md" padding="spacing-component-lg">
        <Grid columns={2} gap="spacing-component-lg">
          <Stack gap="spacing-component-xs">
            <Paragraph size="small">Last key</Paragraph>
            <Label as="p">{key}</Label>
          </Stack>
          <Stack gap="spacing-component-xs">
            <Paragraph size="small">You are on</Paragraph>
            <Label as="p">{place}</Label>
          </Stack>
        </Grid>
      </Box>
    </Stack>
  );
}

function useLessMotion() {
  const [isLess, setIsLess] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setIsLess(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return isLess;
}

function CardTitle({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Stack gap="spacing-component-xs">
      <Heading level={3} size="small">
        {title}
      </Heading>
      <Paragraph color="color-text-subtle">{children}</Paragraph>
    </Stack>
  );
}

/** What is built in, shown, and what nobody has tested yet. */
export default function Accessibility(): React.ReactElement {
  const isLess = useLessMotion();
  const { tested, components, contrast } = homeData;
  return (
    <HomeSection
      id="accessibility"
      isGray
      title="Accessibility"
      text="Some people look, some listen, and some never touch a mouse. The components are built with all of them in mind."
    >
      <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-layout-content-gap">
        <GridItem span={{ base: 1, xlarge: 5 }}>
          <HomeCard>
            <Stack gap="spacing-component-xl">
              <CardTitle title="Keyboard and focus">
                Click in the field, then put your mouse away. Tab moves on, and Space presses. A blue ring shows where
                you are.
              </CardTitle>
              <KeyboardSample />
            </Stack>
          </HomeCard>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 7 }}>
          <Stack gap="spacing-layout-content-gap">
            <HomeCard>
              <Stack gap="spacing-component-xl">
                <CardTitle title="Contrast">
                  The common rule for text is at least 4.5 to 1. These are ours, in light mode.
                </CardTitle>
                <Grid columns={{ base: 2, large: 4 }} gap="spacing-component-md">
                  {contrast.map(({ label, text, background, ratio }) => (
                    <Box
                      key={label}
                      background={background}
                      border="color-border-default"
                      radius="radius-component-md"
                      padding="spacing-component-lg"
                    >
                      <Stack gap="spacing-component-xs">
                        <Label as="p" size="large" color={text}>
                          {ratio} to 1
                        </Label>
                        <Paragraph size="small" color={text}>
                          {label}
                        </Paragraph>
                      </Stack>
                    </Box>
                  ))}
                </Grid>
              </Stack>
            </HomeCard>
            <HomeCard>
              <Stack gap="spacing-component-xl">
                <CardTitle title="Reduced motion">
                  {isLess
                    ? 'Your device asks for less movement, so this bar stands still.'
                    : 'This bar moves. It stands still for people whose device asks for less movement.'}
                </CardTitle>
                <ProgressBar indeterminate size="lg" label="Example of movement" />
              </Stack>
            </HomeCard>
            <Alert
              variant="info"
              title="Not tested yet"
              description={`We haven’t tested with a real screen reader, on phones, or in Safari and Firefox. Of ${components} components, ${tested} have an automatic test, and a test like that finds only part of the problems.`}
            />
          </Stack>
        </GridItem>
      </Grid>
      <div>
        <LinkButton to="/foundations/accessibility" size="large">
          Accessibility guide
        </LinkButton>
      </div>
    </HomeSection>
  );
}
