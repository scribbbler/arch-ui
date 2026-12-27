import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Avatar,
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
import { CallIcon } from '@superuikit/icons/CallIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { CreditCardIcon } from '@superuikit/icons/CreditCardIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { LocalShippingIcon } from '@superuikit/icons/LocalShippingIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { VerifiedUserIcon } from '@superuikit/icons/VerifiedUserIcon';
import { WorkIcon } from '@superuikit/icons/WorkIcon';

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
      <ListItem artwork={<Avatar name="Ada Reed" size="small" />} endEnhancer={<Button kind="secondary" size="compact">Message</Button>}>
        <ListItemLabel description="Design team">Ada Reed</ListItemLabel>
      </ListItem>
      <ListItem artwork={<WorkIcon />}>
        <ListItemLabel description="12 Mill Street">Work</ListItemLabel>
      </ListItem>
      <ListItem
        artwork={<LocalShippingIcon />}
        endEnhancer={<ListItemLabel description="Paid by card">€48</ListItemLabel>}
      >
        <ListItemLabel description="Arrives on Friday">Desk lamp</ListItemLabel>
      </ListItem>
      <ListItem artwork={<NotificationsIcon />} control={<Toggle defaultChecked />}>
        <ListItemLabel description="A day before delivery">Remind me</ListItemLabel>
      </ListItem>
      <ListItem artwork={<VerifiedUserIcon />} href="#devices" endEnhancer={<ChevronRightIcon />}>
        <ListItemLabel>Your devices</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const WithArtworkSizes: Story = {
  render: () => (
    <List>
      <ListItem artwork={<StarIcon />} artworkSize="small">
        <ListItemLabel description="16px">Small</ListItemLabel>
      </ListItem>
      <ListItem artwork={<StarIcon />} artworkSize="medium">
        <ListItemLabel description="24px">Medium</ListItemLabel>
      </ListItem>
      <ListItem artwork={<StarIcon />} artworkSize="large">
        <ListItemLabel description="36px">Large</ListItemLabel>
      </ListItem>
      <ListItem artwork={<Avatar name="Mei Tanaka" size="medium" />}>
        <ListItemLabel description="A picture keeps its own size">Mei Tanaka</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const RoundArtwork: Story = {
  render: () => (
    <List>
      <ListItem artwork={<Avatar name="Omar Haddad" size="small" />} shape="round" endEnhancer="3 min ago">
        <ListItemLabel description="Sent you a message">Omar Haddad</ListItemLabel>
      </ListItem>
      <ListItem artwork={<Avatar name="Lucia Ferri" size="small" />} shape="round" endEnhancer="1 hour ago">
        <ListItemLabel description="Shared a file">Lucia Ferri</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const Interactive: Story = {
  render: () => (
    <List>
      <ListItem artwork={<GroupIcon />} endEnhancer={<ChevronRightIcon />} onClick={() => {}}>
        <ListItemLabel description="8 people">Team</ListItemLabel>
      </ListItem>
      <ListItem artwork={<CreditCardIcon />} endEnhancer={<ChevronRightIcon />} onClick={() => {}}>
        <ListItemLabel description="Card ending in 4242. We use it for every order your team places, until you add another one.">Payment</ListItemLabel>
      </ListItem>
    </List>
  ),
};

/** On a phone, two buttons with words go below the text. Buttons with an icon stay beside it. */
export const TwoActions: Story = {
  render: () => (
    <List>
      {['Ada Reed', 'Omar Haddad'].map((name) => (
        <ListItem
          key={name}
          artwork={<Avatar name={name} size="small" />}
          endEnhancer={
            <>
              <Button kind="tertiary" size="compact" aria-label={`Decline ${name}`}>Decline</Button>
              <Button size="compact" aria-label={`Accept ${name}`}>Accept</Button>
            </>
          }
        >
          <ListItemLabel description="Meeting room 4, Friday 21 May to Monday 24 May">{name}</ListItemLabel>
        </ListItem>
      ))}
      <ListItem
        artwork={<Avatar name="Mia Berg" size="small" />}
        endEnhancer={
          <>
            <Button kind="secondary" size="compact" shape="circle" aria-label="Call Mia Berg" startEnhancer={<CallIcon />} />
            <Button kind="secondary" size="compact" shape="circle" aria-label="Write to Mia Berg" startEnhancer={<MailIcon />} />
          </>
        }
      >
        <ListItemLabel description="Front desk">Mia Berg</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const WithSublist: Story = {
  render: () => (
    <List>
      <ListItem artwork={<GroupIcon />} endEnhancer="3 people">
        <ListItemLabel description="Ada Reed leads">Design team</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} sublist>
        <ListItemLabel description="Icons">Omar Haddad</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} sublist>
        <ListItemLabel description="Research">Mei Tanaka</ListItemLabel>
      </ListItem>
      <ListItem artwork={<PersonIcon />} sublist>
        <ListItemLabel>Lucia Ferri</ListItemLabel>
      </ListItem>
    </List>
  ),
};

export const WithHeading: Story = {
  render: () => (
    <List>
      <ListHeading heading="Recent files" subHeading="Design team" endEnhancer={<Link href="#files">See all</Link>} />
      <ListItem artwork={<DescriptionIcon />} endEnhancer="2 MB">
        <ListItemLabel description="Changed today">Floor plan</ListItemLabel>
      </ListItem>
      <ListItem artwork={<DescriptionIcon />} endEnhancer="640 KB">
        <ListItemLabel description="Changed on Monday">Meeting notes</ListItemLabel>
      </ListItem>
      <ListItem artwork={<ScheduleIcon />} endEnhancer="1 page">
        <ListItemLabel description="Changed in May">Opening hours</ListItemLabel>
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
      <ListItem href="#reports" artwork={<StarIcon />} endEnhancer={<ChevronRightIcon />}>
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
      <ListItem href="#parking" disabled artwork={<StarIcon />} endEnhancer={<ChevronRightIcon />}>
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
    <div style={{ display: 'grid', gap: 'var(--spacing-component-xl)' }}>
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
    </div>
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

/** Something short stays beside the text. What needs more than half of the row goes below it. */
export const NarrowRows: Story = {
  render: () => (
    <div style={{ inlineSize: '14rem' }}>
      <List>
        <ListItem artwork={<StarIcon />} endEnhancer="−€3.20"><ListItemLabel description="Today">Coffee</ListItemLabel></ListItem>
        <ListItem artwork={<LocalShippingIcon />} endEnhancer="Arrives on Friday"><ListItemLabel>Parcel</ListItemLabel></ListItem>
      </List>
    </div>
  ),
};
