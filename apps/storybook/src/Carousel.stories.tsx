import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Card, CardBody, Carousel, Heading, Inline, Paragraph, Stack, Tile } from '@superuikit/components';

const events = [
  ['Product demo', 'Monday, 6 pm'],
  ['Team breakfast', 'Tuesday, 10 am'],
  ['Design review', 'Wednesday, 6 pm'],
  ['Customer call', 'Thursday, 7 pm'],
  ['Open house', 'Friday, 2 pm'],
  ['City run', 'Saturday, 10 am'],
  ['Family picnic', 'Saturday, 2 pm'],
  ['Book swap', 'Sunday, 11 am'],
];

const EventCard = ({ name, time }: { name: string; time: string }) => (
  <Card>
    <CardBody>
      <Stack gap="spacing-component-small">
        <Heading level={3} size="xsmall">{name}</Heading>
        <Paragraph size="small">{time}</Paragraph>
        <Button size="small" kind="secondary" aria-label={`Join ${name}`}>Join</Button>
      </Stack>
    </CardBody>
  </Card>
);

const cards = events.map(([name, time]) => <EventCard key={name} name={name} time={time} />);
const title = <Heading level={2} size="small">Events this week</Heading>;

const meta = {
  title: 'Content Display/Carousel',
  component: Carousel,
  argTypes: {
    itemSize: { control: 'select', options: ['small', 'medium', 'large', 'full', 'auto'] },
    index: { control: false },
    header: { control: false },
    children: { control: false },
  },
  args: { label: 'Events this week', header: title, children: cards },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { itemSize: 'small' } };

export const Large: Story = { args: { itemSize: 'large' } };

export const OneAtATime: Story = { args: { itemSize: 'full' } };

export const StartsInTheMiddle: Story = { args: { defaultIndex: 3 } };

export const OwnWidths: Story = {
  args: {
    label: 'Colors',
    header: undefined,
    itemSize: 'auto',
    children: ['Coral', 'Teal', 'Silver', 'Copper red', 'Cobalt blue', 'Amber', 'Olive', 'Warm white', 'Slate gray', 'Black'].map((color) => (
      <Tile key={color}>{color}</Tile>
    )),
  },
};

export const EverythingFits: Story = { args: { children: cards.slice(0, 2) } };

export const OneItem: Story = { args: { children: cards.slice(0, 1) } };

const Controlled = () => {
  const [index, setIndex] = useState(0);
  return (
    <Stack gap="spacing-component-large">
      <Inline gap="spacing-component-small">
        <Button size="small" onClick={() => setIndex(0)}>Start of the week</Button>
        <Button size="small" kind="secondary" onClick={() => setIndex(5)}>Weekend</Button>
      </Inline>
      <Carousel label="Events this week" header={title} index={index} onIndexChange={setIndex}>
        {cards}
      </Carousel>
    </Stack>
  );
};

export const WithYourOwnButtons: Story = { render: () => <Controlled /> };
