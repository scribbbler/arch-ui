import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { BoltIcon } from '@superuikit/icons/BoltIcon';
import { BookmarkIcon } from '@superuikit/icons/BookmarkIcon';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { CallIcon } from '@superuikit/icons/CallIcon';
import { CloudIcon } from '@superuikit/icons/CloudIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { FlightIcon } from '@superuikit/icons/FlightIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { KeyboardTabIcon } from '@superuikit/icons/KeyboardTabIcon';
import { LanguageIcon } from '@superuikit/icons/LanguageIcon';
import { LockIcon } from '@superuikit/icons/LockIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { MapIcon } from '@superuikit/icons/MapIcon';
import { MicIcon } from '@superuikit/icons/MicIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PaletteIcon } from '@superuikit/icons/PaletteIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { PhotoCameraIcon } from '@superuikit/icons/PhotoCameraIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { SettingsIcon } from '@superuikit/icons/SettingsIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { ShoppingBagIcon } from '@superuikit/icons/ShoppingBagIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { WifiIcon } from '@superuikit/icons/WifiIcon';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Button } from '../../../../../packages/components/src/Button';
import { Calendar } from '../../../../../packages/components/src/Calendar';
import { Display } from '../../../../../packages/components/src/Display';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressCircle } from '../../../../../packages/components/src/ProgressCircle';
import { Rating } from '../../../../../packages/components/src/Rating';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { Toggle } from '../../../../../packages/components/src/Toggle';

/* The pictures in the tiles. Real components wherever there is an interface to see. */

const nothing = () => {};

export const ComponentsPicture = () => (
  <div className="home__parts">
    <div className="home__parts-column">
      <Button size="large" startEnhancer={<AddIcon />}>
        New event
      </Button>
      <SegmentedControl
        aria-label="View"
        size="large"
        activeId="month"
        onChange={nothing}
        fullWidth
        options={[
          { id: 'week', label: 'Week' },
          { id: 'month', label: 'Month' },
        ]}
      />
      <div className="home__parts-row">
        <Toggle checked onChange={nothing} aria-label="On" />
        <Toggle checked={false} onChange={nothing} aria-label="Off" />
        <Stepper aria-label="Guests" min={1} max={9} value={2} onChange={nothing} />
      </div>
      <Slider aria-label="Volume" value={62} onChange={nothing} />
      <div className="home__parts-row">
        <ProgressCircle label="Done" value={64} size="large" showValue />
        <Avatar name="Ada Reed" size="large" />
        <Avatar name="Noor Haddad" size="large" />
      </div>
      <Rating value={4} size="large" readOnly />
    </div>
    <div className="home__parts-card">
      <Calendar defaultMonth={new Date(2027, 2, 1)} value={new Date(2027, 2, 18)} onChange={nothing} />
    </div>
  </div>
);

const RAMPS = ['gray', 'blue', 'purple', 'magenta', 'red', 'orange', 'yellow', 'green', 'teal'];

export const ColorPicture = () => (
  <div className="home__ramps">
    {RAMPS.map((color) => (
      <span key={color} className={`home__ramp home__ramp--${color}`}>
        <i />
        <i />
        <i />
        <i />
      </span>
    ))}
  </div>
);

export const TypographyPicture = () => (
  <div className="home__type">
    <span className="home__type-letters">Aa</span>
    <div className="home__type-styles">
      <Display as="p" size="xsmall">
        Display
      </Display>
      <Heading level={3} size="small">
        Heading
      </Heading>
      <Paragraph>Paragraph</Paragraph>
      <Label as="p" size="small">
        Label
      </Label>
    </div>
  </div>
);

const ICONS = [
  HomeIcon,
  SearchIcon,
  CalendarMonthIcon,
  MailIcon,
  MapIcon,
  FavoriteIcon,
  PersonIcon,
  NotificationsIcon,
  ShoppingBagIcon,
  StarIcon,
  PhotoCameraIcon,
  LockIcon,
  FlightIcon,
  SettingsIcon,
  CloudIcon,
  BoltIcon,
  EditIcon,
  PaletteIcon,
  ShareIcon,
  BookmarkIcon,
  LanguageIcon,
  MicIcon,
  CallIcon,
  WifiIcon,
];

export const IconsPicture = () => (
  <div className="home__icons">
    {ICONS.map((Icon, index) => (
      <span key={index} className={index === 5 ? 'home__icon home__icon--chosen' : 'home__icon'}>
        <Icon filled={index === 5} />
      </span>
    ))}
  </div>
);

export const TokensPicture = () => (
  <div className="home__token">
    <Button>Save changes</Button>
    <span className="home__token-corner" />
    <span className="home__token-space" />
    <span className="home__mark home__mark--radius">button-radius</span>
    <span className="home__mark home__mark--space">button-padding-x-medium</span>
    <span className="home__mark home__mark--color">color-action-primary</span>
  </div>
);

export const AccessibilityPicture = () => (
  <div className="home__keys">
    <span className="home__key">
      Tab
      <KeyboardTabIcon size={24} />
    </span>
    <Button size="large">Book</Button>
  </div>
);

export const PatternsPicture = () => (
  <div className="home__question">
    <Heading level={3} size="xsmall">
      Delete this photo?
    </Heading>
    <Paragraph>You can’t get it back.</Paragraph>
    <div className="home__line home__line--start">
      <Button kind="secondary">Keep it</Button>
      <Button kind="dangerPrimary">Delete</Button>
    </div>
  </div>
);

const Example = ({ id }: { id: string }) => (
  <img
    className={`home__example home__example--${id}`}
    src={useBaseUrl(`/img/examples/${id}.webp`)}
    alt=""
    width="1280"
    height="800"
    loading="lazy"
  />
);

export const ExamplesPicture = () => (
  <div className="home__examples">
    <Example id="website" />
    <span className="home__phone">
      <Example id="mobile-app" />
    </span>
    <Example id="dashboard" />
  </div>
);
