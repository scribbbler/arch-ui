import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Card, CardBody, Carousel, Heading, Inline, Paragraph, Stack, Tile } from '@superuikit/components';

const classes = [
  ['Wheel for beginners', 'Monday, 6 pm'],
  ['Hand building', 'Tuesday, 10 am'],
  ['Glaze lab', 'Wednesday, 6 pm'],
  ['Slab plates', 'Thursday, 7 pm'],
  ['Open studio', 'Friday, 2 pm'],
  ['Teapots', 'Saturday, 10 am'],
  ['Family clay', 'Saturday, 2 pm'],
  ['Raku firing', 'Sunday, 11 am'],
];

const ClassCard = ({ name, time }: { name: string; time: string }) => (
  <Card>
    <CardBody>
      <Stack gap="spacing-component-sm">
        <Heading level={3} size="xsmall">{name}</Heading>
        <Paragraph size="small">{time}</Paragraph>
        <Button size="compact" kind="secondary" aria-label={`Book ${name}`}>Book</Button>
      </Stack>
    </CardBody>
  </Card>
);

const cards = classes.map(([name, time]) => <ClassCard key={name} name={name} time={time} />);
const title = <Heading level={2} size="small">Classes this week</Heading>;

const meta = {
  title: 'Content Display/Carousel',
  component: Carousel,
  argTypes: {
    itemSize: { control: 'select', options: ['small', 'medium', 'large', 'full', 'auto'] },
    index: { control: false },
    header: { control: false },
    children: { control: false },
  },
  args: { label: 'Classes this week', header: title, children: cards },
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
    label: 'Glazes',
    header: undefined,
    itemSize: 'auto',
    children: ['Celadon', 'Tenmoku', 'Shino', 'Copper red', 'Chun blue', 'Ash', 'Oribe', 'Matte white', 'Iron speckle', 'Clear'].map((glaze) => (
      <Tile key={glaze}>{glaze}</Tile>
    )),
  },
};

export const EverythingFits: Story = { args: { children: cards.slice(0, 2) } };

export const OneItem: Story = { args: { children: cards.slice(0, 1) } };

const Controlled = () => {
  const [index, setIndex] = useState(0);
  return (
    <Stack gap="spacing-component-lg">
      <Inline gap="spacing-component-sm">
        <Button size="compact" onClick={() => setIndex(0)}>Start of the week</Button>
        <Button size="compact" kind="secondary" onClick={() => setIndex(5)}>Weekend</Button>
      </Inline>
      <Carousel label="Classes this week" header={title} index={index} onIndexChange={setIndex}>
        {cards}
      </Carousel>
    </Stack>
  );
};

export const WithYourOwnButtons: Story = { render: () => <Controlled /> };
