import React from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardFooter, CardHeader, CardMedia } from '../../../../packages/components/src/Card';
import { Tag } from '../../../../packages/components/src/Tag';
import { nothing, type AnatomyData, type AnatomyPart } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

const container = {
  name: 'Container',
  need: 'required',
  use: 'Holds things that belong together.',
  find: '.superui-card',
} satisfies AnatomyPart;

/** Any logo: a sign and a word. */
const logo = (
  <svg width="96" height="24" viewBox="0 0 96 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <rect x="30" y="7" width="66" height="10" rx="2" />
  </svg>
);

export default [
  {
    caption: 'The four parts',
    width: 'small',
    scale: 'small',
    show: (picture) => (
      <Card>
        <CardHeader heading="Title" paragraph="Text" />
        <CardMedia src={picture} alt="" size="small" />
        <CardBody>
          <Tag>Tag</Tag>
        </CardBody>
        <CardFooter>
          <Button size="small">Button</Button>
        </CardFooter>
      </Card>
    ),
    parts: [
      container,
      {
        name: 'Header',
        need: 'optional',
        use: 'Says what the card is about. Every card that people can press needs one.',
        find: '.superui-card__header',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Media',
        need: 'optional',
        use: 'A picture, a video, a map or a carousel. It goes above, between or under the other parts.',
        find: '.superui-card__media',
        side: 'end',
      },
      {
        name: 'Body',
        need: 'optional',
        use: 'Anything else, such as tags, a list or progress.',
        find: '.superui-card__body',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Footer',
        need: 'optional',
        use: 'One button is best. Two are possible.',
        find: '.superui-card__footer',
        side: 'end',
        isGroup: true,
      },
    ],
  },
  {
    caption: 'Layers of the header, in their order',
    width: 'small',
    scale: 'small',
    show: () => (
      <Card>
        <CardHeader
          eyebrow="Small line"
          eyebrowIcon={<NotificationsIcon />}
          logo={logo}
          heading="Title"
          amount="$45"
          paragraph="Text"
          illustration={<ExampleBadge name="gift" size={56} />}
          onClose={nothing}
        />
      </Card>
    ),
    parts: [
      container,
      {
        name: 'Small line',
        need: 'optional',
        use: 'Says what kind of card it is. It can have an icon.',
        find: '.superui-card__first-line',
        side: 'top',
        narrowSide: 'start',
      },
      { name: 'Logo', need: 'optional', use: 'Shows who it is from.', find: '.superui-card__logo > *', side: 'start' },
      {
        name: 'Title',
        need: 'optional',
        use: 'The subject. Every card that people can press needs one.',
        find: '.superui-card__heading',
        side: 'start',
      },
      {
        name: 'Amount',
        need: 'optional',
        use: 'A large number, such as a price.',
        find: '.superui-card__amount',
        side: 'start',
      },
      { name: 'Text', need: 'optional', use: 'One or two sentences.', find: '.superui-card__paragraph', side: 'bottom', narrowSide: 'start' },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the card away.',
        find: '.superui-card__close',
        side: 'end',
      },
      {
        name: 'Badge',
        need: 'optional',
        use: 'A small drawing of the subject.',
        find: '.superui-card__illustration',
        side: 'end',
      },
    ],
  },
  {
    caption: 'On the media',
    width: 'small',
    scale: 'small',
    show: (picture) => (
      <Card>
        <CardMedia
          src={picture}
          alt="A lake"
          size="small"
          onPlay={nothing}
          action={
            <Button kind="secondary" size="small" shape="circle" hasBackground aria-label="Save">
              <FavoriteIcon />
            </Button>
          }
        />
        <CardHeader heading="Title" />
      </Card>
    ),
    parts: [
      container,
      {
        name: 'Media button',
        need: 'optional',
        use: 'One button for the subject, such as a heart to save it.',
        find: '.superui-card__action .superui-button',
        side: 'end',
      },
      {
        name: 'Play button',
        need: 'optional',
        use: 'Shows that the picture is a video.',
        find: '.superui-card__play',
        side: 'start',
      },
    ],
  },
] satisfies AnatomyData;
