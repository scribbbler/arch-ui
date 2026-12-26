import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { photo } from './photo';
import { Button, Card, CardMedia, CardHeader, CardBody, CardFooter } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/Card',
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card>
      <CardHeader>Card Title</CardHeader>
      <CardBody>
        <p>This is the main content area of the card.</p>
      </CardBody>
      <CardFooter>
        <button>Action</button>
      </CardFooter>
    </Card>
  ),
};

export const BodyOnly: Story = {
  render: () => (
    <Card>
      <CardBody>
        <p>A simple card with just body content.</p>
      </CardBody>
    </Card>
  ),
};

export const ClickableAction: Story = {
  render: () => (
    <Card clickable onClick={() => alert('Card clicked')}>
      <CardBody>
        <p>Click this card to trigger an action.</p>
      </CardBody>
    </Card>
  ),
};

export const ClickableLink: Story = {
  render: () => (
    <Card clickable href="/details">
      <CardBody>
        <p>This card navigates to a URL when clicked.</p>
      </CardBody>
    </Card>
  ),
};

export const WithImage: Story = {
  render: () => (
    <Card>
      <img
        src="https://placehold.co/400x200"
        alt="Placeholder"
        style={{ width: '100%', display: 'block', borderRadius: 'inherit' }}
      />
      <CardBody>
        <h3>Card with image</h3>
        <p>An image placed above the card body.</p>
      </CardBody>
    </Card>
  ),
};

export const WithHeaderAndFooter: Story = {
  render: () => (
    <Card>
      <CardHeader>Project Update</CardHeader>
      <CardBody>
        <p>The latest sprint was completed ahead of schedule. All 12 stories were delivered.</p>
      </CardBody>
      <CardFooter>
        <button>View Details</button>
        <button>Dismiss</button>
      </CardFooter>
    </Card>
  ),
};

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
  gap: 'var(--spacing-component-lg)',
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
          <Button size="compact">Book</Button>
        </CardFooter>
      </Card>
    </div>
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
