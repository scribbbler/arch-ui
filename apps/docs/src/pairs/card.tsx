import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardFooter, CardHeader, CardMedia } from '../../../../packages/components/src/Card';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Link } from '../../../../packages/components/src/Link';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { PageControl } from '../../../../packages/components/src/PageControl';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { useLake } from '../samples/card';
import '../samples/card.css';

/* ─── One subject ────────────────────────────────────────────────────────────── */

function Lamp(): React.ReactElement {
  return (
    <Card>
      <CardHeader heading="Desk lamp, green" amount="€45.00" paragraph="Follows the daylight" />
      <CardFooter>
        <Button size="small">Add to cart</Button>
      </CardFooter>
    </Card>
  );
}

function LampAndMore(): React.ReactElement {
  return (
    <Card>
      <CardHeader
        heading="Desk lamp, green"
        amount="€45.00"
        paragraph="Also: chairs at half the price until Sunday. And get our news every Friday."
      />
      <CardFooter>
        <Inline gap="spacing-component-small">
          <Button size="small">Add to cart</Button>
          <Button size="small" kind="secondary">
            Get news
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}

/* ─── One place to go ────────────────────────────────────────────────────────── */

const TOPICS = ['By Mei Tanaka', 'Travel', 'Share', '8 comments'];

function Article({ hasLinks = false }: { hasLinks?: boolean }): React.ReactElement {
  const content = (
    <>
      <CardMedia src={useLake()} alt="" />
      <CardHeader heading="Five quiet lakes" paragraph={hasLinks ? undefined : 'By Mei Tanaka, 4 minutes'} />
      {hasLinks && (
        <CardBody>
          <Inline gap="spacing-component-small">
            {TOPICS.map((topic) => (
              <Link key={topic} href="#card">
                {topic}
              </Link>
            ))}
          </Inline>
        </CardBody>
      )}
    </>
  );
  return hasLinks ? (
    <Card>{content}</Card>
  ) : (
    <Card clickable href="#card">
      {content}
    </Card>
  );
}

/* ─── A row of cards ─────────────────────────────────────────────────────────── */

function Row({ hasDots = false }: { hasDots?: boolean }): React.ReactElement {
  return (
    <Stack gap="spacing-component-medium">
      <div className="docs-card-row">
        {['Lentil soup', 'Apple cake', 'Rice salad'].map((name) => (
          <Card key={name}>
            <CardHeader heading={name} paragraph="30 minutes" />
          </Card>
        ))}
      </div>
      {hasDots && (
        <Inline justify="center">
          <PageControl numPages={3} />
        </Inline>
      )}
    </Stack>
  );
}

/* ─── Height ─────────────────────────────────────────────────────────────────── */

const NEWS =
  'The library on Mill Street opens again on Monday. The reading room is twice as large now, and there are 40 new seats. ' +
  'A quiet floor is for people who study. Children have a room of their own, with a small stage. ' +
  'Books that people return go into a box beside the door, also at night.';

function ShortNews(): React.ReactElement {
  return (
    <Card clickable href="#card">
      <CardHeader
        heading="The library opens again"
        paragraph="On Monday, with 40 new seats, a quiet floor and a room for children."
      />
    </Card>
  );
}

function ScrollingNews(): React.ReactElement {
  return (
    <Card>
      <CardHeader heading="The library opens again" />
      <CardBody>
        <div className="docs-card-scroll">{NEWS}</div>
      </CardBody>
    </Card>
  );
}

const PROJECTS = ['Budget', 'Website', 'Party'];

const showProjects = (first: string) =>
  function Projects() {
    return (
      <Grid columns={2} gap="spacing-component-medium" align="start">
        {[first, PROJECTS[1]].map((name) => (
          <Card key={name}>
            <CardHeader heading={name} paragraph="5 tasks" />
          </Card>
        ))}
      </Grid>
    );
  };

/* ─── The rest ───────────────────────────────────────────────────────────────── */

/* A poster with words on it, drawn here so that the page doesn't load a picture. */
const POSTER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#f2c14e"/>' +
    '<g fill="#1d3a33" font-family="sans-serif" font-weight="700"><text x="20" y="70" font-size="52">WALK</text>' +
    '<text x="20" y="130" font-size="52">WITH US</text><text x="20" y="190" font-size="52">ON SUNDAY</text>' +
    '<text x="20" y="228" font-size="28">10 AM, at the old bridge</text></g></svg>',
)}`;

function Walks({ isPoster = false }: { isPoster?: boolean }): React.ReactElement {
  const lake = useLake();
  return (
    <Card backgroundImage={isPoster ? POSTER : lake}>
      <CardHeader heading="Weekend walks" paragraph="Easy paths, close to a station" />
    </Card>
  );
}

const showRoom = (shape: 'default' | 'pill') =>
  function Room() {
    return (
      <Card>
        <CardHeader heading="Quiet room" paragraph="For 6 people, with a screen" />
        <CardFooter>
          <Button fullWidth shape={shape}>
            Book this room
          </Button>
        </CardFooter>
      </Card>
    );
  };

/* ─── Buttons ────────────────────────────────────────────────────────────────── */

const showInvoice = (hasMany: boolean) =>
  function Invoice() {
    return (
      <Card>
        <CardHeader heading="Your invoice for May" paragraph="Due on June 5" />
        <CardFooter>
          <Button size="small">Pay now</Button>
          {hasMany &&
            ['Download', 'Send', 'Ask a question'].map((name) => (
              <Button key={name} size="small" kind="secondary">
                {name}
              </Button>
            ))}
        </CardFooter>
      </Card>
    );
  };

function Plan({ colors }: { colors: string[] }): React.ReactElement {
  return (
    <Card>
      <CardBody>
        <Stack gap="spacing-component-xsmall">
          {['Team plan', '€12 a month', '2 months free', 'For up to 10 people'].map((line, index) => (
            <Paragraph key={line} color={colors[index]}>
              {line}
            </Paragraph>
          ))}
        </Stack>
      </CardBody>
    </Card>
  );
}

const PLANTS = [
  { name: 'Fern', price: '€12', text: 'Likes shade' },
  { name: 'Lemon tree', price: '€30', text: 'Likes sun' },
];

const showPlants = (isMixed: boolean) =>
  function Plants() {
    return (
      <Grid columns={2} gap="spacing-component-medium">
        {PLANTS.map(({ name, price, text }, index) => (
          <Card key={name}>
            <CardHeader heading={isMixed && index === 1 ? price : name} />
            <CardBody>
              <Paragraph>{text}</Paragraph>
              <Paragraph>{isMixed && index === 1 ? name : price}</Paragraph>
            </CardBody>
          </Card>
        ))}
      </Grid>
    );
  };

const FILES = [
  ['Budget', 'Monday'],
  ['Floor plan', 'Monday'],
  ['Guest list', 'Sunday'],
  ['Menu', 'Friday'],
  ['Photos', 'Friday'],
  ['Timetable', 'May 2'],
];

function FileList(): React.ReactElement {
  return (
    <List>
      {FILES.map(([name, date]) => (
        <ListItem key={name} sublist endEnhancer={<ListItemLabel>{date}</ListItemLabel>}>
          <ListItemLabel>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
  );
}

function FileCards(): React.ReactElement {
  return (
    <Stack gap="spacing-component-small">
      {FILES.map(([name, date]) => (
        <Card key={name}>
          <CardHeader heading={name} paragraph={date} />
        </Card>
      ))}
    </Stack>
  );
}

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: { show: () => <Lamp />, reason: 'Everything here is about one lamp.' },
      dont: { show: () => <LampAndMore />, reason: 'A lamp, a sale and some news in one box. Nobody knows where to look.' },
    },
    {
      isFull: true,
      do: { show: () => <Article />, reason: 'The whole card opens the article, so nobody can miss it.' },
      dont: { show: () => <Article hasLinks />, reason: 'Four small links are close together, and people hit the wrong one.' },
    },
    {
      isFull: true,
      do: { show: () => <FileList />, reason: 'Six files fit in a short list, and all names start at the same edge.' },
      dont: { show: () => <FileCards />, reason: 'Six cards take three times the space for the same few words.' },
      hasBox: true,
    },
  ],
  Order: [
    {
      isFull: true,
      do: { show: showPlants(false), reason: 'Name, then price. People compare without searching.' },
      dont: { show: showPlants(true), reason: 'The price is on top here and at the bottom there.' },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: () => <Row />, reason: 'The card that is cut off says that there is more.' },
      dont: { show: () => <Row hasDots />, reason: 'The cut card and the dots say the same thing twice.' },
    },
  ],
  Height: [
    {
      isFull: true,
      do: { show: () => <ShortNews />, reason: 'Three lines at most. The rest is on a page of its own.' },
      dont: { show: () => <ScrollingNews />, reason: 'A small box that scrolls hides most of the text.' },
    },
  ],
  Pictures: [
    {
      isFull: true,
      do: { show: () => <Walks />, reason: 'A calm picture leaves room for the words.' },
      dont: { show: () => <Walks isPoster />, reason: 'This picture has words too, and they end up under yours.' },
    },
  ],
  Buttons: [
    {
      isFull: true,
      do: { show: showInvoice(false), reason: 'One button, so everyone knows the next step.' },
      dont: { show: showInvoice(true), reason: 'Four buttons, and people have to read all of them first.' },
    },
    {
      isFull: true,
      do: { show: showRoom('default'), reason: 'A normal button can fill the card.' },
      dont: { show: showRoom('pill'), reason: 'From edge to edge, a pill looks like a bar and not like a button.' },
    },
  ],
  Color: [
    {
      isFull: true,
      do: {
        show: () => <Plan colors={['color-text-default', 'color-text-default', 'color-text-success', 'color-text-subtle']} />,
        reason: 'One line has a color, so everyone sees the good news.',
      },
      dont: {
        show: () => <Plan colors={['color-text-info', 'color-text-danger', 'color-text-success', 'color-text-warning']} />,
        reason: 'Four colors in four lines, and nothing stands out.',
      },
    },
  ],
};

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      do: { show: showProjects(PROJECTS[2]), reason: 'Short titles, so both cards are the same height.' },
      dont: {
        show: showProjects('Summer party with all teams and their families in the park'),
        reason: 'One long title makes its card twice as high as the next.',
      },
    },
  ],
};
