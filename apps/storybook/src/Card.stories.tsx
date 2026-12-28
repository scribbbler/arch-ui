import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { FeedOfCards, layouts } from './CardLayouts';
import { cardColors, ownParts, surfaces } from './CardSurfaces';
import { photo } from './photo';
import { Label, Button, Card, CardMedia, CardHeader, CardBody, CardFooter } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/Card',
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/* About as wide as a card in a row of cards. */
const oneCard: Decorator = (Story) => (
  <div style={{ maxInlineSize: '360px' }}>
    <Story />
  </div>
);

export const Default: Story = {
  decorators: [oneCard],
  render: () => (
    <Card>
      <CardHeader>Team dinner</CardHeader>
      <CardBody>Friday at 18:00, at the long table by the window. Food and drinks are included.</CardBody>
      <CardFooter>
        <Button size="small">Save my seat</Button>
      </CardFooter>
    </Card>
  ),
};

export const BodyOnly: Story = {
  decorators: [oneCard],
  render: () => (
    <Card>
      <CardBody>The office is closed on Monday. Orders go out again on Tuesday morning.</CardBody>
    </Card>
  ),
};

export const ClickableAction: Story = {
  decorators: [oneCard],
  render: () => (
    <Card clickable onClick={() => {}}>
      <CardHeader>Invite a teammate</CardHeader>
      <CardBody>They get an email with a link to join.</CardBody>
    </Card>
  ),
};

export const ClickableLink: Story = {
  decorators: [oneCard],
  render: () => (
    <Card clickable href="#report">
      <CardHeader>Orders in May</CardHeader>
      <CardBody>154 orders, 12 more than in April.</CardBody>
    </Card>
  ),
};

export const WithImage: Story = {
  decorators: [oneCard],
  render: () => (
    <Card>
      <CardMedia src={photo} alt="Hills under a morning sky" />
      <CardHeader>A day in the hills</CardHeader>
      <CardBody>Eight kilometers, with a long stop for lunch.</CardBody>
      <CardFooter>
        <Button size="small">Join the walk</Button>
      </CardFooter>
    </Card>
  ),
};

export const WithHeaderAndFooter: Story = {
  decorators: [oneCard],
  render: () => (
    <Card>
      <CardHeader>
        <div style={{ display: 'grid', gap: 'var(--spacing-component-xsmall)' }}>
          <Label size="small">Report</Label>
          Orders in May
        </div>
      </CardHeader>
      <CardBody>All reports are in. Ada Reed added the numbers for the last week.</CardBody>
      <CardFooter>
        <Button size="small">Open the report</Button>
        <Button kind="secondary" size="small">Not now</Button>
      </CardFooter>
    </Card>
  ),
};

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
  gap: 'var(--spacing-component-large)',
} as const;

const white =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="white"/%3E%3C/svg%3E';

export const PicturePlacement: Story = {
  render: () => (
    <div style={grid}>
      {(['top', 'start', 'end'] as const).map((placement) => (
        <Card key={placement} clickable href="#event">
          <CardMedia src={photo} alt="" placement={placement} />
          <CardHeader>Team dinner</CardHeader>
          <CardBody>Friday, 18:00. Food and drinks are included.</CardBody>
        </Card>
      ))}
    </div>
  ),
};

export const PictureBehind: Story = {
  render: () => (
    <div style={grid}>
      <Card backgroundImage={photo} clickable href="#open">
        <CardHeader>Open house</CardHeader>
        <CardBody>Every Sunday, bring a friend.</CardBody>
      </Card>
      <Card backgroundImage={white}>
        <CardHeader>On a white picture</CardHeader>
        <CardBody>The words can still be read.</CardBody>
        <CardFooter>
          <Button size="small">Book</Button>
        </CardFooter>
      </Card>
    </div>
  ),
};

const Layouts = ({ isLoading = false }) => (
  <div style={{ ...grid, alignItems: 'start' }}>
    {layouts.slice(0, -1).map(([name, draw]) => (
      <section key={name} aria-label={name}>{draw(isLoading)}</section>
    ))}
  </div>
);

/** The same four parts, in many orders. */
export const AllLayouts: Story = { render: () => <Layouts /> };

export const Loading: Story = { render: () => <Layouts isLoading /> };

export const Feed: Story = { render: () => <FeedOfCards /> };

export const FeedLoading: Story = { render: () => <FeedOfCards isLoading /> };

/** Before the content is there. A layer of the header is `true` then. */
export const LoadingWithoutContent: Story = {
  decorators: [oneCard],
  render: () => (
    <Card isLoading>
      <CardHeader eyebrow heading amount illustration />
      <CardFooter />
    </Card>
  ),
};

export const OwnColors: Story = {
  render: () => (
    <div style={grid}>
      <Card colors={{ background: '#7a2e1d', text: '#fff4ec' }}>
        <CardHeader>Autumn sale</CardHeader>
        <CardBody>Blankets and lamps at half the price.</CardBody>
      </Card>
      <Card colors={{ background: '#d9e8d2', text: '#1d3a16' }} clickable onClick={() => {}}>
        <CardHeader>New arrivals</CardHeader>
        <CardBody>A soft green sofa for small rooms.</CardBody>
      </Card>
    </div>
  ),
};

const InOwnColors = ({ tone }: { tone: 'dark' | 'light' }) => (
  <div style={grid}>
    <div data-surface="The parts of the card">{ownParts(cardColors[tone])}</div>
    {Object.entries(surfaces).map(([name, surface]) => (
      <div key={name} data-surface={name}>
        <Card colors={cardColors[tone]}>
          <CardBody>{surface}</CardBody>
        </Card>
      </div>
    ))}
  </div>
);

/** Everything with a background of its own keeps the colors of the theme. visual-tests measures it. */
export const InDarkColors: Story = { render: () => <InOwnColors tone="dark" /> };

export const InLightColors: Story = { render: () => <InOwnColors tone="light" /> };
