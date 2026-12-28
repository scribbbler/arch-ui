import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardFeed,
  CardFooter,
  CardHeader,
  CardMedia,
  Carousel,
  Grid,
  Inline,
  List,
  ListItem,
  ListItemLabel,
  ProgressBar,
  Tag,
} from '@superuikit/components';
import { FavoriteIcon, NotificationsIcon } from '@superuikit/icons';
import { BadgePlaceholder, pictureUrl } from './Placeholder';

/* Twelve cards from the same four parts, without styles of their own. */

const doNothing = () => {};

const badgeAtTheEnd = (
  <Card>
    <CardHeader
      eyebrow="Reminder"
      eyebrowIcon={<NotificationsIcon />}
      heading="Your library books are due on Friday"
      paragraph="Renew all three at once, or bring them back to any branch."
      illustration={<BadgePlaceholder />}
      onClose={doNothing}
    />
    <CardFooter>
      <Button size="small">Renew</Button>
    </CardFooter>
  </Card>
);

const mediaOnTop = (
  <Card clickable href="#hills">
    <CardMedia
      src={pictureUrl}
      alt=""
      action={<Button kind="secondary" size="small" shape="circle" aria-label="Save this walk" startEnhancer={<FavoriteIcon />} />}
    />
    <CardHeader heading="A day in the hills" paragraph="Eight kilometers, with a long stop for lunch." />
  </Card>
);

const mediaInTheMiddle = (
  <Card>
    <CardHeader eyebrow="New this week" heading="The reading room is open again" />
    <CardMedia src={pictureUrl} alt="A room with long tables" size="small" isInset />
    <CardFooter align="full">
      <Button>Book a seat</Button>
    </CardFooter>
  </Card>
);

const mediaAtTheBottom = (
  <Card clickable href="#garden">
    <CardHeader heading="The garden in July" paragraph="Beans, tomatoes and far too much mint." />
    <CardMedia src={pictureUrl} alt="" size="small" />
  </Card>
);

const pictureBehind = (
  <Card backgroundImage={pictureUrl}>
    <CardHeader
      eyebrow="Every Sunday"
      heading="Open house"
      paragraph="Bring a friend and stay for the soup."
      illustration={<BadgePlaceholder />}
    />
    <CardFooter>
      <Button size="small">Save my seat</Button>
    </CardFooter>
  </Card>
);

const amountWithList = (
  <Card>
    <CardHeader heading="Your share for June" amount="€321.00" paragraph="A quarter of all costs of the house." />
    <CardBody hasPadding={false}>
      <List>
        <ListItem sublist endEnhancer="€1,100.00"><ListItemLabel sublist>Rent</ListItemLabel></ListItem>
        <ListItem sublist endEnhancer="€142.00"><ListItemLabel sublist>Power and water</ListItemLabel></ListItem>
        <ListItem sublist endEnhancer="€42.00"><ListItemLabel sublist>Internet</ListItemLabel></ListItem>
        <ListItem sublist endEnhancer={<strong>€1,284.00</strong>}><ListItemLabel sublist><strong>Total</strong></ListItemLabel></ListItem>
      </List>
    </CardBody>
    <CardFooter align="full">
      <Button>Pay my share</Button>
    </CardFooter>
  </Card>
);

const progress = (
  <Card>
    <CardHeader heading="12 of 20 books read" paragraph="Eight to go before the end of the year." illustration={<BadgePlaceholder />} />
    <CardBody>
      <ProgressBar value={12} max={20} label="Books read this year" />
    </CardBody>
    <CardFooter>
      <Button kind="secondary" size="small">Add a book</Button>
    </CardFooter>
  </Card>
);

const tagsWithPicture = (
  <Card>
    <CardHeader heading="Corner bakery" paragraph="Two streets away. Open until 18:00." />
    <CardBody>
      <Inline gap="spacing-component-small">
        <Tag>Bread</Tag>
        <Tag>Coffee</Tag>
        <Tag>Tables outside</Tag>
      </Inline>
    </CardBody>
    <CardMedia src={pictureUrl} alt="A map of the streets around the bakery" size="small" isInset />
  </Card>
);

const video = (
  <Card>
    <CardMedia src={pictureUrl} alt="How to fold a paper boat" onPlay={doNothing} />
    <CardHeader eyebrow="4 minutes" heading="How to fold a paper boat" />
  </Card>
);

const smallCards = (
  <Card>
    <CardHeader heading="Collect a badge for every walk" paragraph="Four are waiting for you." />
    <CardMedia>
      <Carousel label="Badges to collect">
        {['By the river', 'Up the hill', 'Through the woods', 'Around the lake'].map((name) => (
          <Card key={name} clickable onClick={doNothing}>
            <CardHeader heading={name} level={4} illustration={<BadgePlaceholder />} />
          </Card>
        ))}
      </Carousel>
    </CardMedia>
  </Card>
);

function SelectableCards({ isLoading = false }) {
  const [chosen, setChosen] = useState(['Quiet room']);
  return (
    <Grid columns="auto" gap="spacing-container-gap-medium">
      {['Quiet room', 'By the window'].map((name) => (
        <Card
          key={name}
          clickable
          isLoading={isLoading}
          isSelected={chosen.includes(name)}
          onClick={() => setChosen((now) => (now.includes(name) ? now.filter((other) => other !== name) : [...now, name]))}
        >
          <CardHeader heading={name} paragraph="Seats six people" illustration={<BadgePlaceholder />} />
        </Card>
      ))}
    </Grid>
  );
}

export function FeedOfCards({ isLoading = false }) {
  return (
    <CardFeed label="Your week" isLoading={isLoading}>
      {badgeAtTheEnd}
      {mediaOnTop}
      {amountWithList}
      {smallCards}
      {progress}
    </CardFeed>
  );
}

/** The name of each card, and how it looks. */
export const layouts: [string, (isLoading: boolean) => React.ReactNode][] = [
  ['Badge at the end', load(badgeAtTheEnd)],
  ['Media on top', load(mediaOnTop)],
  ['Media in the middle', load(mediaInTheMiddle)],
  ['Media at the bottom', load(mediaAtTheBottom)],
  ['Picture behind', load(pictureBehind)],
  ['Amount with a list', load(amountWithList)],
  ['Progress toward a goal', load(progress)],
  ['Tags with a map', load(tagsWithPicture)],
  ['Video', load(video)],
  ['Small cards in a row', load(smallCards)],
  ['Cards to select', (isLoading) => <SelectableCards isLoading={isLoading} />],
  ['Feed of five cards', (isLoading) => <FeedOfCards isLoading={isLoading} />],
];

function load(card: React.ReactElement<{ isLoading?: boolean }>) {
  const { type: Type, props } = card;
  return function OneCard(isLoading: boolean) {
    return <Type {...props} isLoading={isLoading} />;
  };
}
