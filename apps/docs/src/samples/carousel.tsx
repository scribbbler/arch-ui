/* The live examples on the page of Carousel. */
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { AspectRatioBox } from '../../../../packages/components/src/AspectRatioBox';
import { Card, CardBody } from '../../../../packages/components/src/Card';
import { Carousel, type CarouselProps } from '../../../../packages/components/src/Carousel';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Tile } from '../../../../packages/components/src/Tile';
import './carousel.css';

/** One card with a name and a line below it. */
export const EventCard = ({ name, time }: { name: string; time: string }) => (
  <Card>
    <CardBody>
      <strong>{name}</strong>
      <Paragraph size="small" color="color-text-subtle">
        {time}
      </Paragraph>
    </CardBody>
  </Card>
);

const EVENTS = [
  ['Product demo', 'Monday, 6 PM'],
  ['Design review', 'Tuesday, 10 AM'],
  ['Book club', 'Wednesday, 6 PM'],
  ['Language exchange', 'Thursday, 7 PM'],
  ['Office tour', 'Friday, 2 PM'],
  ['City walk', 'Saturday, 10 AM'],
  ['Family day', 'Saturday, 2 PM'],
  ['Running group', 'Sunday, 11 AM'],
];

type EventsProps = Partial<Omit<CarouselProps, 'children'>> & { count?: number; hasTitle?: boolean };

export const Events = ({ count, hasTitle = true, ...carousel }: EventsProps) => (
  <Carousel label="Events this week" header={hasTitle && <strong>Events this week</strong>} {...carousel}>
    {EVENTS.slice(0, count).map(([name, time]) => (
      <EventCard key={name} name={name} time={time} />
    ))}
  </Carousel>
);

const TOPICS = ['Science', 'Food and drink', 'Art', 'Home and garden', 'Music', 'Books', 'Health and sleep', 'Sports'];

export const Topics = () => (
  <Carousel label="Topics" itemSize="auto">
    {TOPICS.map((name) => (
      <Tile key={name}>{name}</Tile>
    ))}
  </Carousel>
);

const PHOTOS = [
  { file: 'landscape', alt: 'Hills behind a lake' },
  { file: 'mountains', alt: 'Mountains' },
];

/** Photos, with a title above them. */
export function LakePhotos({ title, ...carousel }: { title: string } & Partial<CarouselProps>): React.ReactElement {
  const base = useBaseUrl('/img/components/');
  return (
    <Carousel label={title} header={<strong>{title}</strong>} {...carousel}>
      {[...PHOTOS, ...PHOTOS].map(({ file, alt }, index) => (
        <AspectRatioBox key={index} aspectRatio={3 / 2}>
          <img className="docs-carousel-photo" src={`${base}${file}.svg`} alt={alt} />
        </AspectRatioBox>
      ))}
    </Carousel>
  );
}
