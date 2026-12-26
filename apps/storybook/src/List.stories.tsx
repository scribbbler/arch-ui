import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Checkbox,
  Link,
  List,
  ListItem,
  ListItemLabel,
  ListHeading,
  DescriptionList,
  DescriptionTerm,
  DescriptionDetail,
  Radio,
  RadioGroup,
  Toggle,
} from '@superuikit/components';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';

const meta = {
  title: 'Content Display/List',
  component: List,
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Rich ListItem ──────────────────────────────────────────────────────────── */

export const Default: Story = {
  render: () => (
    <List>
      <ListItem artwork={<PersonIcon />} endEnhancer={<ChevronRightIcon size={20} />}>
        <ListItemLabel description="Software Engineer">Jane Doe</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} endEnhancer={<ChevronRightIcon size={20} />}>
        <ListItemLabel description="Product Designer">John Smith</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} endEnhancer={<ChevronRightIcon size={20} />}>
        <ListItemLabel description="Engineering Manager">Alice Brown</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const WithArtworkSizes: Story = {
  render: () => (
    <List>
      <ListItem artwork={<PersonIcon />} artworkSize="small">
        <ListItemLabel>Small artwork (24px)</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} artworkSize="medium">
        <ListItemLabel>Medium artwork (36px)</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} artworkSize="large">
        <ListItemLabel>Large artwork (48px)</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const RoundArtwork: Story = {
  render: () => (
    <List>
      <ListItem artwork={<PersonIcon />} shape="round" endEnhancer="3m ago">
        <ListItemLabel description="Sent you a message">Jane Doe</ListItemLabel>
      </ListItem>
      <ListItem artwork={<StarIcon filled />} shape="round" endEnhancer="1h ago">
        <ListItemLabel description="Left a review">John Smith</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const Interactive: Story = {
  render: () => (
    <List>
      <ListItem artwork={<PersonIcon />} endEnhancer={<ChevronRightIcon size={20} />} onClick={() => alert('Clicked Jane')}>
        <ListItemLabel description="View profile">Jane Doe</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} endEnhancer={<ChevronRightIcon size={20} />} onClick={() => alert('Clicked John')}>
        <ListItemLabel description="View profile">John Smith</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const WithSublist: Story = {
  render: () => (
    <List>
      <ListItem artwork={<PersonIcon />}>
        <ListItemLabel description="Team Lead">Jane Doe</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} sublist>
        <ListItemLabel description="Frontend" sublist>Alice</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} sublist>
        <ListItemLabel description="Backend" sublist>Bob</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const WithHeading: Story = {
  render: () => (
    <List>
      <ListHeading heading="Team Members" subHeading="Engineering" endEnhancer="3 people" />
      <ListItem artwork={<PersonIcon />}>
        <ListItemLabel description="Software Engineer">Jane Doe</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />}>
        <ListItemLabel description="Software Engineer">John Smith</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />}>
        <ListItemLabel description="Engineering Manager">Alice Brown</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const HeadingWithButton: Story = {
  render: () => (
    <List>
      <ListHeading heading="Recent orders" endEnhancer={<Button kind="tertiary" size="compact">See all</Button>} />
      <ListItem><ListItemLabel description="Arrives on Friday">Desk lamp</ListItemLabel></ListItem>
      <ListHeading heading="Orders from last year that you can still return" endEnhancer={<Link href="#orders">See all</Link>} />
      <ListItem><ListItemLabel description="Return by 12 January">Office chair</ListItemLabel></ListItem>
    </List>
  ),
};

export const LabelOnly: Story = {
  render: () => (
    <List>
      <ListItem><ListItemLabel>Simple item one</ListItemLabel></ListItem>
      <ListItem><ListItemLabel>Simple item two</ListItemLabel></ListItem>
      <ListItem><ListItemLabel>Simple item three</ListItemLabel></ListItem>
    </List>
  ),
};

/* ─── Simple lists ───────────────────────────────────────────────────────────── */

export const Bullet: Story = {
  render: () => (
    <List variant="bullet">
      <li>First item</li>
      <li>Second item</li>
      <li>Third item</li>
    </List>
  ),
};

export const Numbered: Story = {
  render: () => (
    <List variant="number">
      <li>Step one</li>
      <li>Step two</li>
      <li>Step three</li>
    </List>
  ),
};

/* ─── DescriptionList ────────────────────────────────────────────────────────── */

export const Description: Story = {
  render: () => (
    <DescriptionList>
      <DescriptionTerm>Name</DescriptionTerm>
      <DescriptionDetail>Jane Smith</DescriptionDetail>
      <DescriptionTerm>Role</DescriptionTerm>
      <DescriptionDetail>Engineer</DescriptionDetail>
      <DescriptionTerm>Location</DescriptionTerm>
      <DescriptionDetail>San Francisco</DescriptionDetail>
    </DescriptionList>
  ),
};

/* ─── Links, choices, disabled and loading ───────────────────────────────────── */

export const Links: Story = {
  render: () => (
    <List>
      <ListItem href="#reports" artwork={<StarIcon />} endEnhancer={<ChevronRightIcon size={20} />}>
        <ListItemLabel description="24 files">Reports</ListItemLabel>
      </ListItem>
      <ListItem
        href="#room"
        artwork={<StarIcon />}
        endEnhancer={
          <>
            <Button size="compact" kind="secondary">Reserve</Button>
            <Button size="compact" kind="tertiary">Hide</Button>
          </>
        }
      >
        <ListItemLabel description="Free on Friday">Meeting room</ListItemLabel>
      </ListItem>
      <ListItem href="#parking" disabled artwork={<StarIcon />} endEnhancer={<ChevronRightIcon size={20} />}>
        <ListItemLabel description="Closed for repairs">Parking</ListItemLabel>
      </ListItem>
      <ListItem onClick={() => {}} disabled artwork={<StarIcon />}>
        <ListItemLabel description="Sold out">Office chair</ListItemLabel>
      </ListItem>
    </List>
  ),
};

function ChoiceRows() {
  const [giftWrap, setGiftWrap] = useState(true);
  const [receipt, setReceipt] = useState(false);
  const [remind, setRemind] = useState(true);
  const [day, setDay] = useState('friday');
  return (
    <>
      <List>
        <ListItem control={<Checkbox checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />} controlPlacement="start">
          <ListItemLabel description="Paper and a ribbon">Gift wrap</ListItemLabel>
        </ListItem>
        <ListItem control={<Checkbox checked={receipt} onChange={(e) => setReceipt(e.target.checked)} />} controlPlacement="start">
          <ListItemLabel description="Without prices">Gift receipt</ListItemLabel>
        </ListItem>
        <ListItem artwork={<StarIcon />} control={<Toggle checked={remind} onChange={(e) => setRemind(e.target.checked)} />}>
          <ListItemLabel description="A day before delivery">Remind me</ListItemLabel>
        </ListItem>
        <ListItem artwork={<StarIcon />} disabled control={<Toggle checked={false} onChange={() => {}} />}>
          <ListItemLabel description="Not in your plan">Express delivery</ListItemLabel>
        </ListItem>
      </List>
      <RadioGroup legend="Day" name="day" value={day} onChange={setDay}>
        <List>
          <ListItem control={<Radio value="friday" />}>
            <ListItemLabel description="18:00 to 20:00">Friday</ListItemLabel>
          </ListItem>
          <ListItem control={<Radio value="sunday" />}>
            <ListItemLabel description="10:00 to 12:00">Sunday</ListItemLabel>
          </ListItem>
        </List>
      </RadioGroup>
    </>
  );
}

export const Choices: Story = { render: () => <ChoiceRows /> };

export const Loading: Story = {
  render: () => (
    <>
      <List isLoading>{null}</List>
      <List>
        <ListItem artwork={<StarIcon />}>
          <ListItemLabel description="24 files">Reports</ListItemLabel>
        </ListItem>
        <ListItem artwork={<StarIcon />} isLoading>{null}</ListItem>
      </List>
    </>
  ),
};
