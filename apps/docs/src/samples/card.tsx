/* The live examples on the page of Card. */
import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import {
  Card,
  CardBody,
  CardFeed,
  CardFooter,
  CardHeader,
  CardMedia,
  type CardHeaderProps,
  type CardMediaPlacement,
} from '../../../../packages/components/src/Card';
import { Carousel } from '../../../../packages/components/src/Carousel';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';
import { NamedSamples } from '../components/Samples';

export const useLake = () => useBaseUrl('/img/components/landscape.svg');
const useMountains = () => useBaseUrl('/img/components/mountains.svg');

/** The place in a card is 56px. */
const badge = (name: string) => <ExampleBadge name={name} size={56} />;

/** As many next to each other as fit, up to two. */
function Two({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, small: 2 }} gap="spacing-component-large" align="start">
        {children}
      </Grid>
    </Box>
  );
}

/* ─── Ten cards from the same four parts ─────────────────────────────────────── */

interface CardExampleProps {
  level?: CardHeaderProps['level'];
  isLoading?: boolean;
}

function Reminder({ level, isLoading }: CardExampleProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(true);
  if (!isOpen) {
    return (
      <Inline>
        <Button kind="secondary" size="small" onClick={() => setIsOpen(true)}>
          Show the card again
        </Button>
      </Inline>
    );
  }
  return (
    <Card isLoading={isLoading}>
      <CardHeader
        level={level}
        eyebrow="Reminder"
        eyebrowIcon={<NotificationsIcon />}
        heading="Your library books are due on Friday"
        paragraph="Renew all three at once, or bring them back."
        illustration={badge('calendar')}
        onClose={() => setIsOpen(false)}
      />
      <CardFooter>
        <Button size="small">Renew</Button>
      </CardFooter>
    </Card>
  );
}

function Walk({ level, isLoading }: CardExampleProps): React.ReactElement {
  const [isSaved, setIsSaved] = useState(false);
  return (
    <Card clickable href="#walk" isLoading={isLoading}>
      <CardMedia
        src={useMountains()}
        alt=""
        action={
          <Button
            kind="secondary"
            size="small"
            shape="circle"
            hasBackground
            isSelected={isSaved}
            aria-label="Save this walk"
            onClick={() => setIsSaved(!isSaved)}
          >
            <FavoriteIcon filled={isSaved} />
          </Button>
        }
      />
      <CardHeader level={level} heading="A day in the hills" paragraph="Eight kilometers, with a long stop for lunch." />
    </Card>
  );
}

function ByTheWater({ level }: CardExampleProps): React.ReactElement {
  return (
    <Card>
      <CardHeader level={level} eyebrow="New this week" heading="A quiet place by the water" />
      <CardMedia src={useLake()} alt="A lake with trees around it" size="small" isInset />
      <CardFooter align="full">
        <Button>Book a table</Button>
      </CardFooter>
    </Card>
  );
}

function PictureLast({ level }: CardExampleProps): React.ReactElement {
  return (
    <Card clickable href="#lakes">
      <CardHeader level={level} heading="Five quiet lakes" paragraph="All of them are easy to reach by train." />
      <CardMedia src={useLake()} alt="" size="small" focalPoint="left" />
    </Card>
  );
}

function OpenHouse({ level }: CardExampleProps): React.ReactElement {
  return (
    <Card backgroundImage={useMountains()}>
      <CardHeader
        level={level}
        eyebrow="Every Sunday"
        heading="Open house"
        paragraph="Bring a friend and stay for the soup."
        illustration={badge('gift')}
      />
      <CardFooter>
        <Button size="small">Save my seat</Button>
      </CardFooter>
    </Card>
  );
}

const COSTS = [
  ['Rent', '$1,100.00'],
  ['Power and water', '$142.00'],
  ['Internet', '$42.00'],
];

function Costs({ level, isLoading }: CardExampleProps): React.ReactElement {
  return (
    <Card isLoading={isLoading}>
      <CardHeader level={level} heading="Your share for June" amount="$321.00" paragraph="A quarter of all costs." />
      <CardBody hasPadding={false}>
        <List>
          {COSTS.map(([name, price]) => (
            <ListItem key={name} sublist endEnhancer={price}>
              <ListItemLabel sublist>{name}</ListItemLabel>
            </ListItem>
          ))}
          <ListItem sublist endEnhancer={<strong>$1,284.00</strong>}>
            <ListItemLabel sublist>
              <strong>Total</strong>
            </ListItemLabel>
          </ListItem>
        </List>
      </CardBody>
      <CardFooter align="full">
        <Button>Pay my share</Button>
      </CardFooter>
    </Card>
  );
}

function BooksRead({ level, isLoading }: CardExampleProps): React.ReactElement {
  return (
    <Card isLoading={isLoading}>
      <CardHeader
        level={level}
        heading="12 of 20 books read"
        paragraph="Eight to go before the end of the year."
        illustration={badge('ribbon')}
      />
      <CardBody>
        <ProgressBar value={12} max={20} label="Books read this year" />
      </CardBody>
      <CardFooter>
        <Button kind="secondary" size="small">
          Add a book
        </Button>
      </CardFooter>
    </Card>
  );
}

function Bakery({ level }: CardExampleProps): React.ReactElement {
  return (
    <Card>
      <CardHeader level={level} heading="Corner bakery" paragraph="Two streets away. Open until 6 PM." />
      <CardBody>
        <Inline gap="spacing-component-small">
          <Tag>Bread</Tag>
          <Tag>Coffee</Tag>
          <Tag>Tables outside</Tag>
        </Inline>
      </CardBody>
      <CardMedia src={useLake()} alt="The view from the tables" size="small" isInset focalPoint="left" />
    </Card>
  );
}

function PaperBoat({ level }: CardExampleProps): React.ReactElement {
  return (
    <Card>
      <CardMedia src={useLake()} alt="How to fold a paper boat" onPlay={nothing} />
      <CardHeader level={level} eyebrow="4 minutes" heading="How to fold a paper boat" />
    </Card>
  );
}

const WALKS = [
  ['By the river', 'map'],
  ['Up the hill', 'rocket'],
  ['Through the woods', 'search'],
  ['Around the lake', 'globe'],
];

function Badges({ level, label }: { level: 4 | 5; label: string }): React.ReactElement {
  return (
    <Card>
      <CardHeader level={level} heading="Collect a badge for every walk" paragraph="Four are waiting for you." />
      <CardMedia>
        <Carousel label={label}>
          {WALKS.map(([name, picture]) => (
            <Card key={name} clickable href="#badge">
              <CardHeader level={level === 4 ? 5 : 6} heading={name} illustration={badge(picture)} />
            </Card>
          ))}
        </Carousel>
      </CardMedia>
    </Card>
  );
}

const TOPICS = [
  { name: 'Weather', words: 'Every morning at 7 AM', picture: 'bell' },
  { name: 'Events', words: 'What happens near you', picture: 'calendar' },
];

/** Cards that people turn on and off, as many as they like. */
export function Topics({ level = 5 }: CardExampleProps): React.ReactElement {
  const [chosen, setChosen] = useState(['Weather']);
  return (
    <Two>
      {TOPICS.map(({ name, words, picture }) => (
        <Card
          key={name}
          clickable
          isSelected={chosen.includes(name)}
          onClick={() => setChosen((now) => (now.includes(name) ? now.filter((other) => other !== name) : [...now, name]))}
        >
          <CardHeader level={level} heading={name} paragraph={words} illustration={badge(picture)} />
        </Card>
      ))}
    </Two>
  );
}

/** Five cards under each other, or in a grid when there is room. */
export function Week(): React.ReactElement {
  return (
    <CardFeed label="Your week">
      <Reminder level={5} />
      <Walk level={5} />
      <Costs level={5} />
      <Badges level={5} label="Badges of this week" />
      <BooksRead level={5} />
    </CardFeed>
  );
}

export const TenCards = () => (
  <NamedSamples
    columns={2}
    items={[
      { name: 'Badge at the end', sample: <Reminder level={4} /> },
      { name: 'Picture on top', sample: <Walk level={4} /> },
      { name: 'Picture in the middle', sample: <ByTheWater level={4} /> },
      { name: 'Picture at the bottom', sample: <PictureLast level={4} /> },
      { name: 'Picture behind', sample: <OpenHouse level={4} /> },
      { name: 'Amount with a list', sample: <Costs level={4} /> },
      { name: 'Progress toward a goal', sample: <BooksRead level={4} /> },
      { name: 'Tags with a picture', sample: <Bakery level={4} /> },
      { name: 'Video', sample: <PaperBoat level={4} /> },
      { name: 'Small cards in a row', sample: <Badges level={4} label="Badges to collect" /> },
    ]}
  />
);

export const TwoCards = () => (
  <Two>
    <Reminder level={2} />
    <Walk level={2} />
  </Two>
);

/* ─── Types ──────────────────────────────────────────────────────────────────── */

const Meeting = ({ level = 4 }: CardExampleProps) => (
  <Card>
    <CardHeader level={level} heading="Team meeting" paragraph="Friday, 2 PM" />
    <CardFooter>
      <Button size="small">Join</Button>
    </CardFooter>
  </Card>
);

export const PlainCard = () => <Meeting />;

export const SmallFeed = () => (
  <CardFeed label="Today">
    <Meeting />
    <Card>
      <CardHeader level={4} heading="Two new invoices" paragraph="From this week" />
    </Card>
  </CardFeed>
);

export const ReadCard = () => <Meeting level={5} />;

export const PressableCard = () => (
  <Card clickable href="#budget">
    <CardHeader level={5} heading="Budget for next year" paragraph="Changed today by Omar Haddad" />
  </Card>
);

export function SelectableCard(): React.ReactElement {
  const [isSelected, setIsSelected] = useState(true);
  return (
    <Card clickable isSelected={isSelected} onClick={() => setIsSelected(!isSelected)}>
      <CardHeader level={5} heading="Weekly report" paragraph="Every Monday at 9 AM" />
    </Card>
  );
}

/* ─── Pictures ───────────────────────────────────────────────────────────────── */

export const TopPicture = () => (
  <Card>
    <CardMedia src={useLake()} alt="" />
    <CardHeader level={5} heading="Five quiet lakes" paragraph="Easy to reach by train" />
  </Card>
);

const SidePicture = ({ placement }: { placement: CardMediaPlacement }) => (
  <Card>
    <CardMedia src={useLake()} alt="" placement={placement} />
    <CardHeader level={5} heading="Five quiet lakes" paragraph="Easy to reach by train" />
  </Card>
);

export const SidePictures = () => (
  <Stack gap="spacing-component-medium">
    <SidePicture placement="start" />
    <SidePicture placement="end" />
  </Stack>
);

export const BackgroundPicture = () => (
  <Card backgroundImage={useMountains()}>
    <CardHeader level={5} heading="Mountains in spring" paragraph="31 photos" />
  </Card>
);

/* ─── Behavior ───────────────────────────────────────────────────────────────── */

export function LoadingCards(): React.ReactElement {
  const [isLoading, setIsLoading] = useState(true);
  return (
    <Stack gap="spacing-component-large">
      <Toggle checked={isLoading} onChange={(event) => setIsLoading(event.target.checked)}>
        Loading
      </Toggle>
      <Two>
        <BooksRead level={4} isLoading={isLoading} />
        <Walk level={4} isLoading={isLoading} />
      </Two>
    </Stack>
  );
}

export const LongWords = () => (
  <Two>
    <Card>
      <CardHeader
        level={4}
        eyebrow="From the team that looks after the building and the garden around it"
        heading="The entrance on Mill Street is closed from Monday, because new doors come in, and people who use a wheelchair, a bike or a stroller can use the one on Canal Street, which is open every day until late in the evening"
      />
    </Card>
    <Card>
      <CardHeader level={4} heading="All sales so far" amount="$1,234,567,890,123.00" paragraph="In every country, since 2019" />
    </Card>
  </Two>
);

export const OwnColors = () => (
  <Two>
    <Card colors={{ background: '#7a2e1d', text: '#fff4ec' }}>
      <CardHeader level={4} heading="Autumn sale" paragraph="All desk lamps at half the price." />
    </Card>
    <Card>
      <CardHeader level={4} heading="New in the shop" paragraph="A desk lamp that follows the daylight." />
    </Card>
  </Two>
);

/** The same picture twice: cut around the middle, and around the sun on the left. */
export function Cropping(): React.ReactElement {
  const lake = useLake();
  return (
    <Two>
      <Card>
        <CardMedia src={lake} alt="" placement="start" />
        <CardHeader level={4} heading="The middle" paragraph="Nobody said where the subject is, so the sun is cut off." />
      </Card>
      <Card>
        <CardMedia src={lake} alt="" placement="start" focalPoint="left" />
        <CardHeader level={4} heading="The left" paragraph="The sun is the subject, so this card keeps it." />
      </Card>
    </Two>
  );
}

/* ─── A page with a few of them ──────────────────────────────────────────────── */

const TRIPS = [
  { name: 'Five quiet lakes', text: 'By train, 2 days' },
  { name: 'Over three hills', text: 'On foot, 4 days' },
  { name: 'Along the coast', text: 'By bike, 3 days' },
];

export function Trips({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const pictures = [useLake(), useMountains(), useLake()];
  return (
    <Box isContainer>
      <Grid columns={isNarrow ? 1 : { base: 1, medium: 3 }} gap="spacing-component-large">
        {TRIPS.slice(0, isNarrow ? 2 : 3).map(({ name, text }, index) => (
          <Card key={name} clickable href={`#trip-${index}`}>
            <CardMedia src={pictures[index]} alt="" focalPoint={index === 2 ? 'left' : undefined} />
            <CardHeader level={4} heading={name} paragraph={text} />
          </Card>
        ))}
      </Grid>
    </Box>
  );
}
