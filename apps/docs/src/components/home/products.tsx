import React from 'react';
import { CoffeeIcon } from '@superuikit/icons/CoffeeIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { ShoppingCartIcon } from '@superuikit/icons/ShoppingCartIcon';
import { PlayArrowIcon } from '@superuikit/icons/PlayArrowIcon';
import { SendIcon } from '@superuikit/icons/SendIcon';
import { SkipNextIcon } from '@superuikit/icons/SkipNextIcon';
import { SkipPreviousIcon } from '@superuikit/icons/SkipPreviousIcon';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Button } from '../../../../../packages/components/src/Button';
import { BarChart } from '../../../../../packages/components/src/Charts';
import { Display } from '../../../../../packages/components/src/Display';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Input } from '../../../../../packages/components/src/Input';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../../packages/components/src/ProgressBar';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Tag } from '../../../../../packages/components/src/Tag';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import { Cover } from './Cover';

const nothing = () => {};

export interface Product {
  isDark?: boolean;
  content: React.ReactNode;
}

const amount = (text: string) => <Label as="span">{text}</Label>;

export const products: Record<string, Product> = {
  files: {
    content: (
      <>
        <Label as="p" size="large">
          Holiday photos
        </Label>
        <ProgressBar label="64% uploaded" showLabel value={64} />
        <Button kind="secondary" fullWidth>
          Pause
        </Button>
        <List>
          <ListItem artwork={<FolderIcon />}>
            <ListItemLabel description="128 files">Recipes</ListItemLabel>
          </ListItem>
        </List>
      </>
    ),
  },
  chat: {
    content: (
      <>
        <div className="home__bubble">Did the train leave on time?</div>
        <div className="home__bubble home__bubble--own">Yes, I’m in coach 4</div>
        <div className="home__bubble">Then I’ll make dinner for seven</div>
        <div className="home__line">
          <Input aria-label="Message" placeholder="Message" defaultValue="See you soon" />
          <Button aria-label="Send">
            <SendIcon />
          </Button>
        </div>
        <List>
          <ListItem artwork={<Avatar name="Noor Haddad" size="small" />}>
            <ListItemLabel description="Shared 4 photos">Noor Haddad</ListItemLabel>
          </ListItem>
          <ListItem artwork={<Avatar name="Book club" size="small" />}>
            <ListItemLabel description="On Thursday">Book club</ListItemLabel>
          </ListItem>
        </List>
      </>
    ),
  },
  alerts: {
    content: (
      <>
        <Heading level={3} size="xsmall">
          Notifications
        </Heading>
        <List>
          {['Messages', 'Payments', 'News'].map((name) => (
            <ListItem
              key={name}
              endEnhancer={<Toggle checked={name !== 'News'} onChange={nothing} aria-label={name} />}
            >
              <ListItemLabel>{name}</ListItemLabel>
            </ListItem>
          ))}
        </List>
      </>
    ),
  },
  bank: {
    content: (
      <>
        <div className="home__person">
          <Avatar name="Ada Reed" size="medium" />
          <div>
            <Label as="p">To Ada Reed</Label>
            <Paragraph size="small" color="color-text-subtle">
              Main account
            </Paragraph>
          </div>
        </div>
        <Display size="medium" className="home__amount">
          €48.00
        </Display>
        <Button fullWidth>Send €48.00</Button>
        <List>
          <ListItem artwork={<CoffeeIcon />} endEnhancer={amount('−€3.20')}>
            <ListItemLabel description="Today">Corner Café</ListItemLabel>
          </ListItem>
          <ListItem artwork={<ShoppingCartIcon />} endEnhancer={amount('−€41.85')}>
            <ListItemLabel description="Yesterday">Groceries</ListItemLabel>
          </ListItem>
          <ListItem artwork={<HomeIcon />} endEnhancer={amount('−€720.00')}>
            <ListItemLabel description="March 1">Rent</ListItemLabel>
          </ListItem>
        </List>
      </>
    ),
  },
  report: {
    content: (
      <>
        <div className="home__between">
          <Heading level={3} size="small">
            This week
          </Heading>
          <SegmentedControl
            aria-label="Period"
            size="small"
            activeId="week"
            onChange={nothing}
            options={[
              { id: 'day', label: 'Day' },
              { id: 'week', label: 'Week' },
              { id: 'month', label: 'Month' },
            ]}
          />
        </div>
        <div className="home__figures">
          <div>
            <Display size="xsmall" as="p">
              1,284
            </Display>
            <Paragraph color="color-text-subtle">Orders</Paragraph>
          </div>
          <div>
            <Display size="xsmall" as="p">
              €48,210
            </Display>
            <Paragraph color="color-text-subtle">Sales</Paragraph>
          </div>
        </div>
        <BarChart
          title="Orders by day"
          summary="Saturday was the busiest day."
          headingLevel={3}
          data={[
            { day: 'Mon', orders: 142 },
            { day: 'Tue', orders: 165 },
            { day: 'Wed', orders: 158 },
            { day: 'Thu', orders: 184 },
            { day: 'Fri', orders: 226 },
            { day: 'Sat', orders: 251 },
            { day: 'Sun', orders: 158 },
          ]}
          x="day"
          y={{ key: 'orders', name: 'Orders' }}
          showValues
        />
        <div className="home__line home__line--start">
          <Button startEnhancer={<DownloadIcon />}>Download report</Button>
          <Button kind="secondary">Share</Button>
        </div>
        <List>
          <ListItem endEnhancer={<Tag variant="success">Paid</Tag>}>
            <ListItemLabel description="3 items, €64.00">Order 2184</ListItemLabel>
          </ListItem>
          <ListItem endEnhancer={<Tag variant="warning">Waiting</Tag>}>
            <ListItemLabel description="1 item, €18.50">Order 2183</ListItemLabel>
          </ListItem>
        </List>
      </>
    ),
  },
  music: {
    isDark: true,
    content: (
      <>
        <div className="home__photo">
          <Cover />
        </div>
        <div className="home__between">
          <div>
            <Heading level={3} size="small">
              Low Tide
            </Heading>
            <Paragraph color="color-text-subtle">The Paper Boats</Paragraph>
          </div>
          <Button kind="tertiary" shape="circle" aria-label="Favorite">
            <FavoriteIcon filled />
          </Button>
        </div>
        <div>
          <Slider aria-label="Position" value={38} onChange={nothing} />
          <div className="home__between">
            <Label size="small" color="color-text-subtle">
              1:24
            </Label>
            <Label size="small" color="color-text-subtle">
              3:41
            </Label>
          </div>
        </div>
        <div className="home__line home__line--middle">
          <Button kind="tertiary" shape="circle" aria-label="Previous">
            <SkipPreviousIcon filled />
          </Button>
          <Button shape="pill" startEnhancer={<PlayArrowIcon filled />}>
            Play
          </Button>
          <Button kind="tertiary" shape="circle" aria-label="Next">
            <SkipNextIcon filled />
          </Button>
        </div>
        <List>
          <ListItem endEnhancer={amount('4:02')}>
            <ListItemLabel description="The Paper Boats">Harbor Lights</ListItemLabel>
          </ListItem>
          <ListItem endEnhancer={amount('2:57')}>
            <ListItemLabel description="Ines Moreau">Slow Morning</ListItemLabel>
          </ListItem>
        </List>
      </>
    ),
  },
};
