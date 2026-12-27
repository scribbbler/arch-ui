import React from 'react';
import { BedIcon } from '@superuikit/icons/BedIcon';
import { KitchenIcon } from '@superuikit/icons/KitchenIcon';
import { WeekendIcon } from '@superuikit/icons/WeekendIcon';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Button } from '../../../../../packages/components/src/Button';
import { BarChart } from '../../../../../packages/components/src/Charts';
import { Display } from '../../../../../packages/components/src/Display';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressCircle } from '../../../../../packages/components/src/ProgressCircle';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import Named from './Named';

const PERIODS = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];
const WEEK = [
  { day: 'Mon', used: 9.1 },
  { day: 'Tue', used: 7.4 },
  { day: 'Wed', used: 10.2 },
  { day: 'Thu', used: 8.8 },
  { day: 'Fri', used: 11.6 },
  { day: 'Sat', used: 13.3 },
  { day: 'Sun', used: 8.4 },
];
const ROOMS = [
  {
    name: 'Living room',
    note: '21°, lights on',
    icon: <WeekendIcon />,
    isOn: true,
  },
  { name: 'Kitchen', note: '20°, oven on', icon: <KitchenIcon />, isOn: true },
  { name: 'Bedroom', note: '18°, all off', icon: <BedIcon />, isOn: false },
];
const nothing = () => {};

/** An app for the energy a home uses. Its components have their names on them. */
export default function EnergyScreen(): React.ReactElement {
  return (
    <div className="home__energy">
      <div className="home__top">
        <Heading level={2} size="small">
          Home energy
        </Heading>
        <Named name="Segmented control" className="home__periods">
          <SegmentedControl aria-label="Period" options={PERIODS} activeId="week" onChange={nothing} fullWidth />
        </Named>
        <Named name="Avatar" className="home__named--fit">
          <Avatar name="Ada Reed" size="medium" />
        </Named>
      </div>
      <div className="home__columns">
        <div className="home__column home__column--today">
          <div>
            <Label as="p" color="color-text-subtle">
              Used today
            </Label>
            <div className="home__figure">
              <Display size="large" as="p">
                8.4
              </Display>
              <Heading level={2} size="medium">
                kWh
              </Heading>
            </div>
            <Paragraph color="color-text-subtle">4.9 kWh less than yesterday</Paragraph>
          </div>
          <div className="home__limit">
            <div className="home__limit-title">
              <Label as="p">Daily limit</Label>
              <Label as="p">12 kWh</Label>
            </div>
            <Named name="Slider">
              <Slider aria-label="Daily limit" min={0} max={20} value={12} onChange={nothing} />
            </Named>
          </div>
          <div className="home__buttons">
            <Named name="Button">
              <Button>Save the limit</Button>
            </Named>
            <Button kind="secondary">Cancel</Button>
          </div>
        </div>
        <div className="home__column">
          <Named name="Chart">
            <BarChart
              title="This week"
              summary="68.8 kWh in total"
              headingLevel={3}
              data={WEEK}
              x="day"
              y={{ key: 'used', name: 'kWh' }}
              showValues
              size="large"
            />
          </Named>
        </div>
        <div className="home__column home__column--rooms">
          <div className="home__solar">
            <Named name="Progress circle">
              <ProgressCircle label="From the roof" value={64} size="large" showValue />
            </Named>
            <div>
              <Label as="p" size="large">
                From the roof
              </Label>
              <Paragraph color="color-text-subtle">5.4 kWh of sun today</Paragraph>
            </div>
          </div>
          <Named name="List">
            <List>
              {ROOMS.map(({ name, note, icon, isOn }) => (
                <ListItem
                  key={name}
                  artwork={<Icon size="medium">{icon}</Icon>}
                  endEnhancer={<Toggle checked={isOn} onChange={nothing} aria-label={name} />}
                >
                  <ListItemLabel description={note}>{name}</ListItemLabel>
                </ListItem>
              ))}
            </List>
          </Named>
        </div>
      </div>
    </div>
  );
}
