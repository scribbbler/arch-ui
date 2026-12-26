import React, { useId, useMemo, useState } from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { Alert } from '../../../../../packages/components/src/Alert';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { Tag } from '../../../../../packages/components/src/Tag';
import { createTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import { homeData } from './homeData';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';

const { semantic, start, primitives, followers } = homeData.corner;
/* The parts beside the names use these. */
const SHOWN = ['button-radius', 'tag-radius-large', 'alert-radius'].filter((name) => followers.includes(name));

/** One of the three layers: what it is, its real names, and what they say. */
function Layer({ title, text, names, value }: { title: string; text: string; names: string[]; value: string }) {
  return (
    <Stack gap="spacing-component-sm">
      <Stack gap="spacing-component-xs">
        <Heading level={3} size="xsmall">
          {title}
        </Heading>
        <Paragraph color="color-text-subtle">{text}</Paragraph>
      </Stack>
      <Inline gap="spacing-component-sm" align="center">
        {names.map((name) => (
          <Tag key={name} size="medium">
            {name}
          </Tag>
        ))}
        <ArrowForwardIcon size={20} rtl aria-label="is" />
        <Label as="p">{value}</Label>
      </Inline>
    </Stack>
  );
}

/** One token gets another value, and the real components that use it follow. */
export default function TokenChain(): React.ReactElement {
  const id = useId();
  const [chosen, setChosen] = useState(start);
  const { value } = primitives.find(({ name }) => name === chosen) ?? primitives[0];
  const theme = useMemo(
    () => createTheme({ name: 'Corners', colorScheme: 'light', overrides: { [semantic]: `var(--${chosen})` } }),
    [chosen],
  );
  return (
    <HomeSection
      id="tokens"
      title="Design tokens"
      text="A token is a name for a choice, such as how round a corner is. Change the choice once, and everything that uses the name follows."
    >
      <Grid columns={{ base: 1, xlarge: 2 }} gap="spacing-56" align="center">
        <GridItem>
          <Stack gap="spacing-32">
            <Stack gap="spacing-component-sm">
              <Label as="p" size="small" id={id}>
                Corners, in pixels
              </Label>
              <SegmentedControl
                aria-labelledby={id}
                options={primitives.map((primitive) => ({
                  id: primitive.name,
                  label: parseInt(primitive.value, 10).toString(),
                }))}
                activeId={chosen}
                onChange={setChosen}
                fullWidth
              />
            </Stack>
            <Layer title="1. Primitive" text="A plain value with a name." names={[chosen]} value={value} />
            <Layer
              title="2. Semantic"
              text="What the value is for. This is the name to use."
              names={[semantic]}
              value={chosen}
            />
            <Layer
              title="3. Component"
              text={`Where it is used. ${followers.length - SHOWN.length} more names follow the same choice.`}
              names={SHOWN}
              value={semantic}
            />
          </Stack>
        </GridItem>
        <GridItem>
          <Box
            border="color-border-default"
            radius="radius-component-lg"
            padding={{ base: 'spacing-component-xl', large: 'spacing-48' }}
          >
            <ThemeProvider theme={theme}>
              <Stack gap="spacing-32">
                <Alert variant="success" title="Changes saved" description="Everyone can see them now." />
                <FormControl>
                  <FormLabel>Name</FormLabel>
                  <Input defaultValue="Ada Reed" autoComplete="off" />
                </FormControl>
                <Inline gap="spacing-component-md" align="center">
                  <Stepper aria-label="Copies" defaultValue={1} min={1} max={9} />
                  <Tag size="large">Draft</Tag>
                  <Tag size="large" variant="info">
                    In review
                  </Tag>
                </Inline>
                <Inline gap="spacing-component-md">
                  <Button size="large">Save</Button>
                  <Button size="large" kind="secondary">
                    Cancel
                  </Button>
                </Inline>
              </Stack>
            </ThemeProvider>
          </Box>
        </GridItem>
      </Grid>
      <div>
        <LinkButton to="/foundations/design-tokens" size="large">
          Token guide
        </LinkButton>
      </div>
    </HomeSection>
  );
}
