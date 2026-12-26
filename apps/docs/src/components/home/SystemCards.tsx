import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { LocalFireDepartmentIcon } from '@superuikit/icons/LocalFireDepartmentIcon';
import { PaletteIcon } from '@superuikit/icons/PaletteIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { ShoppingBagIcon } from '@superuikit/icons/ShoppingBagIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { BarChart } from '../../../../../packages/components/src/Charts';
import { Display } from '../../../../../packages/components/src/Display';
import {
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  FormSuccessMessage,
} from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Rating } from '../../../../../packages/components/src/Rating';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import StudioHelper from '../StudioHelper';
import HomeCard from './HomeCard';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';
import SiteLink from './SiteLink';

/** The name of a card, which links to its page, and a sentence. */
function CardTitle({ title, to, text }: { title: string; to: string; text: string }) {
  return (
    <Stack gap="spacing-component-xs">
      <Heading level={3} size="small">
        <SiteLink to={to}>{title}</SiteLink>
      </Heading>
      <Paragraph color="color-text-subtle">{text}</Paragraph>
    </Stack>
  );
}

/** A card of the overview: a name that links to its page, a sentence, and something real to try. */
function SystemCard({
  title,
  to,
  text,
  children,
}: {
  title: string;
  to: string;
  text: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <HomeCard>
      <Stack gap="spacing-component-xl">
        <CardTitle title={title} to={to} text={text} />
        {children}
      </Stack>
    </HomeCard>
  );
}

const MEANINGS = [
  { color: 'success', text: 'Booked', Icon: CheckCircleIcon },
  { color: 'warning', text: '2 places left', Icon: WarningIcon },
  { color: 'danger', text: 'Payment failed', Icon: ErrorIcon },
  { color: 'info', text: 'New class', Icon: InfoIcon },
];

function Colors() {
  return (
    <Grid columns={2} gap="spacing-component-sm">
      {MEANINGS.map(({ color, text, Icon }) => (
        <Box
          key={color}
          background={`color-feedback-${color}-strong`}
          color={`color-feedback-${color}-strong-text`}
          radius="radius-component-md"
          padding="spacing-component-lg"
          minHeight="size-112"
        >
          <Stack gap="spacing-component-sm">
            <Icon filled />
            <Label color={`color-feedback-${color}-strong-text`}>{text}</Label>
          </Stack>
        </Box>
      ))}
    </Grid>
  );
}

const TEXT_SIZES = [
  {
    name: 'Heading, small',
    show: () => (
      <Heading level={4} size="small">
        Clay
      </Heading>
    ),
  },
  { name: 'Display, extra small', show: () => <Display size="xsmall">Clay</Display> },
  { name: 'Display, medium', show: () => <Display size="medium">Clay</Display> },
  { name: 'Display, large', show: () => <Display size="large">Clay</Display> },
];

function TextSizes() {
  const [size, setSize] = useState(3);
  const { name, show } = TEXT_SIZES[size];
  return (
    <Stack gap="spacing-component-lg">
      <Box height="size-112">
        <div className="docs-home__baseline">{show()}</div>
      </Box>
      <FormControl>
        <FormLabel endContent={<Label size="small">{name}</Label>}>Text style</FormLabel>
        <Slider
          min={0}
          max={TEXT_SIZES.length - 1}
          value={size}
          onChange={setSize}
          formatValue={(index) => TEXT_SIZES[index].name}
        />
      </FormControl>
    </Stack>
  );
}

const ICONS = [
  HomeIcon,
  CalendarMonthIcon,
  FavoriteIcon,
  PaletteIcon,
  PersonIcon,
  ScheduleIcon,
  ShoppingBagIcon,
  StarIcon,
  LocalFireDepartmentIcon,
  InfoIcon,
];

function Icons() {
  const [isFilled, setIsFilled] = useState(false);
  return (
    <Stack gap="spacing-component-xl">
      <Grid columns={5} gap="spacing-component-xl">
        {ICONS.map((Icon, index) => (
          <Icon key={index} filled={isFilled} />
        ))}
      </Grid>
      <Toggle checked={isFilled} onChange={(event) => setIsFilled(event.target.checked)}>
        Filled
      </Toggle>
    </Stack>
  );
}

function EmailField() {
  const [email, setEmail] = useState('ada@kiln');
  const isRight = /^\S+@\S+\.\S{2,}$/.test(email);
  return (
    <FormControl invalid={!isRight} positive={isRight}>
      <FormLabel>Email</FormLabel>
      <Input type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} />
      <FormHelperText>We’ll send your booking here.</FormHelperText>
      <FormErrorMessage>Add an ending, such as .com</FormErrorMessage>
      <FormSuccessMessage>That looks right</FormSuccessMessage>
    </FormControl>
  );
}

const toStars = (count: number) => `${count} ${count === 1 ? 'star' : 'stars'}`;

function KeyboardRating() {
  const [stars, setStars] = useState(4);
  return (
    <Stack gap="spacing-component-lg">
      <Rating aria-label="Rate this class" size="lg" value={stars} onChange={setStars} />
      <Paragraph size="small">Go to the stars with Tab, then use the arrow keys.</Paragraph>
      <Paragraph size="small">A screen reader can say: “{toStars(stars)}”.</Paragraph>
    </Stack>
  );
}

function DarkSample() {
  const [isDark, setIsDark] = useState(true);
  return (
    <Stack gap="spacing-component-xl">
      <ThemeProvider theme={isDark ? DarkTheme : LightTheme}>
        <Box
          background="color-background-default"
          border="color-border-default"
          radius="radius-component-md"
          padding="spacing-component-xl"
        >
          <Stack gap="spacing-component-lg">
            <Inline gap="spacing-component-sm" justify="space-between">
              <Heading level={4} size="xsmall">
                Raku night
              </Heading>
              <Tag variant="warning" icon={<LocalFireDepartmentIcon />}>
                Friday
              </Tag>
            </Inline>
            <Paragraph>Fire your own pots outside, after dark.</Paragraph>
            <Inline gap="spacing-component-sm">
              <Button size="compact">Book a place</Button>
              <Button size="compact" kind="secondary">
                Ask a question
              </Button>
            </Inline>
          </Stack>
        </Box>
      </ThemeProvider>
      <Toggle checked={isDark} onChange={(event) => setIsDark(event.target.checked)}>
        Dark mode
      </Toggle>
    </Stack>
  );
}

const BOOKINGS = [
  { day: 'Mon', wheel: 8, hand: 5 },
  { day: 'Tue', wheel: 11, hand: 6 },
  { day: 'Wed', wheel: 9, hand: 9 },
  { day: 'Thu', wheel: 14, hand: 7 },
  { day: 'Fri', wheel: 16, hand: 10 },
  { day: 'Sat', wheel: 22, hand: 15 },
];

const AI_PAGES = [
  { title: 'AI prompt', to: '/components/ai-prompt', text: 'where people ask.' },
  { title: 'AI message', to: '/components/ai-message', text: 'the question and the answer.' },
  { title: 'AI source', to: '/components/ai-source', text: 'where an answer comes from.' },
  { title: 'AI feedback', to: '/components/ai-feedback', text: 'was it a good answer?' },
  { title: 'When to use AI', to: '/patterns/ai-when-to-use', text: 'and when to leave it out.' },
];

/** Foundations and components, each shown by the thing itself. */
export default function SystemCards(): React.ReactElement {
  return (
    <HomeSection
      id="system"
      isGray
      title="Foundations and components"
      text="Foundations are the choices that everything shares. Components are the parts you build with. Try them below."
    >
      <Grid columns={{ base: 1, large: 6, xlarge: 12 }} gap="spacing-layout-content-gap">
        <GridItem span={{ base: 1, large: 3, xlarge: 5 }}>
          <SystemCard title="Color" to="/foundations/color" text="Each color has a job.">
            <Colors />
          </SystemCard>
        </GridItem>
        <GridItem span={{ base: 1, large: 3, xlarge: 7 }}>
          <SystemCard title="Typography" to="/foundations/typography" text="From small print to big news.">
            <TextSizes />
          </SystemCard>
        </GridItem>
        <GridItem span={{ base: 1, large: 3, xlarge: 4 }}>
          <SystemCard title="Icons" to="/foundations/icons" text="Outlined and filled, from Google.">
            <Icons />
          </SystemCard>
        </GridItem>
        <GridItem span={{ base: 1, large: 3, xlarge: 4 }}>
          <SystemCard title="Form field" to="/components/form-field" text="Fix the email, and see what it says.">
            <EmailField />
          </SystemCard>
        </GridItem>
        <GridItem span={{ base: 1, large: 6, xlarge: 4 }}>
          <SystemCard title="Accessibility" to="/foundations/accessibility" text="It works without a mouse.">
            <KeyboardRating />
          </SystemCard>
        </GridItem>
        <GridItem span={{ base: 1, large: 6, xlarge: 7 }}>
          <SystemCard
            title="Charts"
            to="/components/charts"
            text="Look at the bars, or read the same numbers in a table."
          >
            <BarChart
              title="Places booked this week"
              summary="Saturday is the busiest day."
              headingLevel={4}
              size="small"
              data={BOOKINGS}
              x="day"
              xName="Day"
              y={[
                { key: 'wheel', name: 'Wheel' },
                { key: 'hand', name: 'By hand' },
              ]}
            />
          </SystemCard>
        </GridItem>
        <GridItem span={{ base: 1, large: 6, xlarge: 5 }}>
          <SystemCard title="Dark mode" to="/get-started/dark-mode" text="Every component has a dark look too.">
            <DarkSample />
          </SystemCard>
        </GridItem>
        <GridItem span="full">
          <HomeCard>
            <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-layout-content-gap">
              <GridItem span={{ base: 1, xlarge: 5 }}>
                <Stack gap="spacing-component-xl">
                  <CardTitle
                    title="AI chat"
                    to="/components/ai-chat"
                    text="Everything for an AI helper in your own app. This example knows two answers."
                  />
                  <Stack gap="spacing-component-md">
                    {AI_PAGES.map(({ title, to, text }) => (
                      <Paragraph key={to}>
                        <SiteLink to={to}>{title}</SiteLink>: {text}
                      </Paragraph>
                    ))}
                  </Stack>
                </Stack>
              </GridItem>
              <GridItem span={{ base: 1, xlarge: 7 }}>
                <StudioHelper hasAnswer />
              </GridItem>
            </Grid>
          </HomeCard>
        </GridItem>
      </Grid>
      <Inline gap="spacing-component-md">
        <LinkButton to="/components" size="large">
          All components
        </LinkButton>
        <LinkButton to="/components/which-one-do-i-need" size="large" kind="tertiary">
          Choosing a component
        </LinkButton>
      </Inline>
    </HomeSection>
  );
}
