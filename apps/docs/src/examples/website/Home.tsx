import React from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Card } from '../../../../../packages/components/src/Card';
import { Display } from '../../../../../packages/components/src/Display';
import { Grid } from '../../../../../packages/components/src/Grid';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { Stack } from '../../../../../packages/components/src/Stack';
import business from '../travel/business.json';
import { CoastPicture } from '../travel/CoastPicture';
import { formatCount, formatMinutes } from '../travel/format';
import { stays, stops } from '../travel/stays';
import { SearchBar, type SearchBarProps } from './SearchBar';
import { StayCard } from './StayCard';

export interface HomeProps {
  searchBar: SearchBarProps;
  saved: string[];
  onSave: (id: string) => void;
  onStop: (stop: string) => void;
}

const shortWalks = stays.filter(({ walk }) => walk <= 7).slice(0, 4);

export function Home({ searchBar, saved, onSave, onStop }: HomeProps) {
  return (
    <>
      <div className="travel-hero">
        <div className="travel-centered">
          <Box maxWidth="size-container-large" paddingY={{ base: 'spacing-component-xlarge', large: 'spacing-layout-section-gap' }}>
            <Stack gap="spacing-component-medium">
              <Display as="h1" size="medium">
                Stays you can walk to from the train
              </Display>
              <Paragraph size="large">Five stops on the Estuary Line. No car, no taxi, no transfer.</Paragraph>
            </Stack>
          </Box>
        </div>
        <div className="travel-hero__picture">
          <CoastPicture />
        </div>
        <div className="travel-hero__search">
          <div className="travel-centered">
            <SearchBar {...searchBar} />
          </div>
        </div>
      </div>

      <div className="travel-centered">
        <Stack gap="spacing-layout-section-gap">
          <Stack as="section" aria-labelledby="stops" gap="spacing-component-xlarge">
            <SectionHeading titleId="stops" title="Stops on the line" description="Trains leave Aldercross Central every hour." />
            <ol className="travel-line-map">
              {stops.map(({ id, name, minutes, text }) => (
                <li key={id} className="travel-line-map__stop">
                  <a className="travel-line-map__link" href="#/stays" onClick={() => onStop(id)}>
                    <span className="travel-line-map__name">{name}</span>
                    <span className="travel-line-map__time">{formatMinutes(minutes)}</span>
                    <span className="travel-line-map__text">{text}</span>
                    <span className="travel-line-map__text">{formatCount(stays.filter(({ stop }) => stop === id).length, 'stay')}</span>
                  </a>
                </li>
              ))}
            </ol>
          </Stack>

          <Stack as="section" aria-labelledby="short-walks" gap="spacing-component-xlarge">
            <SectionHeading
              titleId="short-walks"
              title="Short walks"
              description="Seven minutes or less from the platform."
              endEnhancer={
                <Button as="a" href="#/stays" kind="tertiary" size="small">
                  See all stays
                </Button>
              }
            />
            <Grid columns={{ base: 1, small: 2, xlarge: 4 }} gap="spacing-component-xlarge">
              {shortWalks.map((stay) => (
                <StayCard key={stay.id} stay={stay} isSaved={saved.includes(stay.id)} onSave={onSave} />
              ))}
            </Grid>
          </Stack>

          <Box
            as="section"
            aria-labelledby="checked"
            background="color-accent-subtle"
            radius="radius-component-large"
            padding={{ base: 'spacing-component-xlarge', large: 'spacing-layout-edge' }}
          >
            <Grid columns={{ base: 1, large: 2 }} gap="spacing-component-xlarge" align="center">
              <SectionHeading
                titleId="checked"
                size="large"
                title="We walk every route first"
                description={`Before a stay goes online, someone from ${business.name} walks there from the platform, with a suitcase.`}
              />
              <Card>
                <List>
                  {[
                    ['The real time', 'With luggage, not at a run.'],
                    ['Hills and surface', 'So you know if the wheels of your suitcase will work.'],
                    ['Light in the evening', 'We say so when a part of the path is dark.'],
                  ].map(([title, text]) => (
                    <ListItem key={title} artwork={<CheckCircleIcon filled />}>
                      <ListItemLabel description={text}>{title}</ListItemLabel>
                    </ListItem>
                  ))}
                </List>
              </Card>
            </Grid>
          </Box>
        </Stack>
      </div>
    </>
  );
}
