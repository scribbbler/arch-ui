import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { photo } from './photo';
import { MessageCard } from '@superuikit/components';

const meta = {
  title: 'Messaging/MessageCard',
  component: MessageCard,
  argTypes: {
    heading: { control: 'text' },
    paragraph: { control: 'text' },
    buttonLabel: { control: 'text' },
    image: { control: 'text' },
    onClick: { action: 'onClick' },
  },
} satisfies Meta<typeof MessageCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    heading: 'Welcome aboard',
    paragraph: 'We are glad to have you. Here is what to expect next.',
    buttonLabel: 'Get started',
  },
};

export const WithImage: Story = {
  args: {
    image: 'https://placehold.co/600x200',
    heading: 'New feature available',
    paragraph: 'Check out the latest updates we have shipped this week.',
    buttonLabel: 'Learn more',
  },
};

const stack = { display: 'grid', gap: 'var(--spacing-component-lg)' } as const;

export const ImagePlacement: Story = {
  render: () => (
    <div style={stack}>
      {(['top', 'start', 'end'] as const).map((placement) => (
        <MessageCard
          key={placement}
          image={photo}
          imagePlacement={placement}
          heading="Your bowl is ready"
          paragraph="It came out of the kiln this morning. Pick it up before Friday."
          buttonLabel="Plan a pickup"
        />
      ))}
    </div>
  ),
};

export const WholeCard: Story = {
  render: () => (
    <div style={stack}>
      <MessageCard
        clickable
        href="#kiln"
        image={photo}
        imagePlacement="end"
        heading="Kiln opening"
        paragraph="See what came out this week."
      />
      <MessageCard
        clickable
        heading="Two spots left"
        paragraph="Raku evening, this Saturday."
        buttonLabel="Book a spot"
        buttonKind="primary"
        onClick={() => {}}
      />
    </div>
  ),
};

export const OwnColors: Story = {
  render: () => (
    <MessageCard
      colors={{ background: '#7a2e1d', text: '#fff4ec' }}
      image={photo}
      imagePlacement="end"
      focalPoint="30% 20%"
      heading="Terracotta week"
      paragraph="Red clay at half the price until Sunday."
      buttonLabel="Shop clay"
      onClick={() => {}}
    />
  ),
};

export const Closable: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-lg)' }}>
      {(['top', 'start', 'end', undefined] as const).map((imagePlacement) => (
        <MessageCard key={String(imagePlacement)} image={imagePlacement && photo} imagePlacement={imagePlacement} heading="Bring a friend" paragraph="Your friend's first class is free in March." buttonLabel="Send an invite" onClose={() => {}} />
      ))}
    </div>
  ),
};
