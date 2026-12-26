import React, { useEffect, useRef, useState } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { BookmarkIcon } from '@superuikit/icons/BookmarkIcon';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { LockIcon } from '@superuikit/icons/LockIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { ShoppingBagIcon } from '@superuikit/icons/ShoppingBagIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { BarChart } from '../../../../../packages/components/src/Charts';
import { Checkbox } from '../../../../../packages/components/src/Checkbox';
import { Display } from '../../../../../packages/components/src/Display';
import {
  FormControl,
  FormErrorMessage,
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
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import HomeCard from './HomeCard';
import { homeData } from './homeData';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';
import SiteLink from './SiteLink';

const number = new Intl.NumberFormat('en-US');

/** The name of a card, which links to its page, and a sentence. A number comes first, and makes the name large. */
function CardTitle({ title, to, count, text }: { title: string; to: string; count?: number; text: string }) {
  return (
    <Stack gap="spacing-component-xs">
      <Heading level={3} size={count ? 'xxlarge' : 'medium'}>
        {count && `${number.format(count)} `}
        <SiteLink to={to}>{title}</SiteLink>
      </Heading>
      <Paragraph color="color-text-subtle">{text}</Paragraph>
    </Stack>
  );
}

const VISITS = [
  { day: 'Mon', visits: 120 },
  { day: 'Tue', visits: 180 },
  { day: 'Wed', visits: 150 },
  { day: 'Thu', visits: 240 },
  { day: 'Fri', visits: 210 },
];
const PERIODS = ['Day', 'Week', 'Month'].map((label) => ({ id: label, label }));

/** A few components, close together. All of them work. */
function ComponentSamples() {
  const [stars, setStars] = useState(4);
  const [period, setPeriod] = useState('Week');
  return (
    <Grid columns={{ base: 1, large: 2 }} gap="spacing-40">
      <GridItem>
        <Stack gap="spacing-component-xl">
          <Inline gap="spacing-component-md">
            <Button>Save</Button>
            <Button kind="secondary">Cancel</Button>
            <Button kind="tertiary" shape="circle" aria-label="Add">
              <AddIcon />
            </Button>
          </Inline>
          <SegmentedControl aria-label="Period" options={PERIODS} activeId={period} onChange={setPeriod} fullWidth />
          <Inline gap="spacing-component-xl">
            <Toggle defaultChecked>Notifications</Toggle>
            <Checkbox defaultChecked>Remember me</Checkbox>
          </Inline>
          <FormControl>
            <FormLabel>Volume</FormLabel>
            <Slider defaultValue={60} />
          </FormControl>
          <Inline gap="spacing-component-md" align="center">
            <Rating aria-label="Rating" value={stars} onChange={setStars} />
            <Tag variant="success">Active</Tag>
            <Tag variant="info">New</Tag>
          </Inline>
        </Stack>
      </GridItem>
      <GridItem>
        <BarChart
          title="Visits per day"
          summary="Thursday had the most visits."
          headingLevel={4}
          size="medium"
          data={VISITS}
          x="day"
          xName="Day"
          y={[{ key: 'visits', name: 'Visits' }]}
        />
      </GridItem>
    </Grid>
  );
}

const MEANINGS = [
  { color: 'success', text: 'Saved', Icon: CheckCircleIcon },
  { color: 'warning', text: 'Almost full', Icon: WarningIcon },
  { color: 'danger', text: 'Not sent', Icon: ErrorIcon },
  { color: 'info', text: 'New version', Icon: InfoIcon },
];

const TEXT_STYLES = [
  { name: 'Paragraph, medium', show: () => <Paragraph>Aa</Paragraph> },
  {
    name: 'Heading, medium',
    show: () => (
      <Heading level={4} size="medium">
        Aa
      </Heading>
    ),
  },
  { name: 'Display, medium', show: () => <Display size="medium">Aa</Display> },
  { name: 'Display, large', show: () => <Display size="large">Aa</Display> },
];

function FoundationSamples() {
  const [style, setStyle] = useState(TEXT_STYLES.length - 1);
  const { name, show } = TEXT_STYLES[style];
  return (
    <Stack gap="spacing-component-xl">
      <Grid columns={2} gap="spacing-component-sm">
        {MEANINGS.map(({ color, text, Icon }) => (
          <Box
            key={color}
            background={`color-feedback-${color}-strong`}
            color={`color-feedback-${color}-strong-text`}
            radius="radius-component-md"
            padding="spacing-component-md"
          >
            <Stack gap="spacing-component-sm">
              <Icon filled />
              <Label color={`color-feedback-${color}-strong-text`}>{text}</Label>
            </Stack>
          </Box>
        ))}
      </Grid>
      <Box height="size-112">
        <div className="docs-home__baseline">{show()}</div>
      </Box>
      <FormControl>
        <FormLabel endContent={<Label size="small">{name}</Label>}>Text style</FormLabel>
        <Slider
          min={0}
          max={TEXT_STYLES.length - 1}
          value={style}
          onChange={setStyle}
          formatValue={(index) => TEXT_STYLES[index].name}
        />
      </FormControl>
    </Stack>
  );
}

const ICONS = [
  HomeIcon,
  CalendarMonthIcon,
  FavoriteIcon,
  PersonIcon,
  ScheduleIcon,
  MailIcon,
  ShoppingBagIcon,
  StarIcon,
  LockIcon,
  FolderIcon,
  BookmarkIcon,
  NotificationsIcon,
];

function IconSamples() {
  const [isFilled, setIsFilled] = useState(false);
  return (
    <Stack gap="spacing-component-xl">
      <Grid columns={6} gap={{ base: 'spacing-component-md', small: 'spacing-component-xl' }}>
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

/** A small form that shows a mistake, waits, and says that it worked. */
function PatternSample() {
  const [email, setEmail] = useState('ada@example');
  const [state, setState] = useState<'start' | 'wrong' | 'saving' | 'saved'>('start');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (state === 'saving') return;
    if (!/^\S+@\S+\.\S{2,}$/.test(email)) {
      setState('wrong');
      return;
    }
    setState('saving');
    timer.current = setTimeout(() => setState('saved'), 1200);
  };

  return (
    <form noValidate onSubmit={save}>
      <Stack gap="spacing-component-lg">
        <FormControl invalid={state === 'wrong'} positive={state === 'saved'} readOnly={state === 'saving'}>
          <FormLabel>Email</FormLabel>
          <Input
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setState('start');
            }}
          />
          <FormErrorMessage>Add an ending, such as .com</FormErrorMessage>
          <FormSuccessMessage>Saved</FormSuccessMessage>
        </FormControl>
        <div>
          <Button type="submit" isLoading={state === 'saving'} loadingText="Saving…">
            Save
          </Button>
        </div>
      </Stack>
    </form>
  );
}

/** Everything that Super UI has, each shown by the thing itself. */
export default function Inside(): React.ReactElement {
  return (
    <HomeSection
      id="inside"
      isGray
      title="What’s inside"
      text="Foundations, components, patterns and icons. The parts below are real, so try them."
    >
      <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-layout-content-gap">
        <GridItem span={{ base: 1, xlarge: 8 }}>
          <HomeCard>
            <Stack gap="spacing-40">
              <CardTitle
                title="components"
                to="/components"
                count={homeData.components}
                text="From buttons to charts. Each has its own page."
              />
              <ComponentSamples />
            </Stack>
          </HomeCard>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 4 }}>
          <HomeCard>
            <Stack gap="spacing-component-xl">
              <CardTitle
                title="Foundations"
                to="/foundations/color"
                text="Color, type, space, corners and movement. Everything shares them."
              />
              <FoundationSamples />
            </Stack>
          </HomeCard>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 5 }}>
          <HomeCard>
            <Stack gap="spacing-32">
              <CardTitle
                title="icons"
                to="/foundations/icons"
                count={homeData.icons}
                text="Material Symbols from Google, outlined and filled."
              />
              <IconSamples />
            </Stack>
          </HomeCard>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 7 }}>
          <HomeCard>
            <Grid columns={{ base: 1, large: 2 }} gap="spacing-40">
              <GridItem>
                <Stack gap="spacing-component-xl">
                  <CardTitle
                    title="Patterns"
                    to="/patterns/forms"
                    text="How components work together. Save the form to see one."
                  />
                  <Inline gap="spacing-component-md">
                    {homeData.patterns.map(({ title, url }) => (
                      <SiteLink key={url} to={url}>
                        {title}
                      </SiteLink>
                    ))}
                  </Inline>
                </Stack>
              </GridItem>
              <GridItem>
                <PatternSample />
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
