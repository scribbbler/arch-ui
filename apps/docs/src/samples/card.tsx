/* The live examples on the page of Card. */
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardFooter, CardHeader, CardMedia, type CardMediaPlacement } from '../../../../packages/components/src/Card';
import { Grid } from '../../../../packages/components/src/Grid';
import { Paragraph } from '../../../../packages/components/src/Paragraph';

export const useLake = () => useBaseUrl('/img/components/landscape.svg');
const useMountains = () => useBaseUrl('/img/components/mountains.svg');

/** As many next to each other as fit, up to two. */
function Two({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, small: 2 }} gap="spacing-component-large">
        {children}
      </Grid>
    </Box>
  );
}

function Lake(): React.ReactElement {
  return (
    <Card clickable href="#lake">
      <CardMedia src={useLake()} alt="" />
      <CardHeader>A weekend at the lake</CardHeader>
      <CardBody>12 photos, shared by Mei Tanaka.</CardBody>
    </Card>
  );
}

function Mountains(): React.ReactElement {
  return (
    <Card clickable href="#mountains" backgroundImage={useMountains()}>
      <CardHeader>Mountains in spring</CardHeader>
      <CardBody>31 photos, shared by Omar Haddad.</CardBody>
    </Card>
  );
}

export function Albums(): React.ReactElement {
  return (
    <Two>
      <Lake />
      <Mountains />
    </Two>
  );
}

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export function PlainCard(): React.ReactElement {
  return (
    <Card>
      <CardHeader>Team meeting</CardHeader>
      <CardBody>Friday, 2 PM</CardBody>
      <CardFooter>
        <Button size="small">Join</Button>
      </CardFooter>
    </Card>
  );
}

export function PressableCard(): React.ReactElement {
  return (
    <Card clickable href="#budget">
      <CardHeader>Budget for next year</CardHeader>
      <CardBody>Changed today by Omar Haddad.</CardBody>
    </Card>
  );
}

/* ─── Pictures ───────────────────────────────────────────────────────────────── */

export function TopPicture(): React.ReactElement {
  return (
    <Card>
      <CardMedia src={useLake()} alt="" />
      <CardHeader>Five quiet lakes</CardHeader>
      <CardBody>Easy to reach by train.</CardBody>
    </Card>
  );
}

function SidePicture({ placement }: { placement: CardMediaPlacement }): React.ReactElement {
  return (
    <Card>
      <CardMedia src={useLake()} alt="" placement={placement} />
      <CardHeader>Five quiet lakes</CardHeader>
      <CardBody>Easy to reach by train, also in winter.</CardBody>
    </Card>
  );
}

export function SidePictures(): React.ReactElement {
  return (
    <Grid gap="spacing-component-medium">
      <SidePicture placement="start" />
      <SidePicture placement="end" />
    </Grid>
  );
}

export function BackgroundPicture(): React.ReactElement {
  return (
    <Card backgroundImage={useMountains()}>
      <CardHeader>Mountains in spring</CardHeader>
      <CardBody>31 photos</CardBody>
    </Card>
  );
}

export function OwnColors(): React.ReactElement {
  return (
    <Two>
      <Card colors={{ background: '#7a2e1d', text: '#fff4ec' }}>
        <CardHeader>Autumn sale</CardHeader>
        <CardBody>All desk lamps at half the price.</CardBody>
      </Card>
      <Card>
        <CardHeader>New in the shop</CardHeader>
        <CardBody>A desk lamp that follows the daylight.</CardBody>
      </Card>
    </Two>
  );
}

/** The same picture twice: cut around the middle, and around the sun on the left. */
export function Cropping(): React.ReactElement {
  const lake = useLake();
  return (
    <Two>
      <Card>
        <CardMedia src={lake} alt="" placement="start" />
        <CardHeader>The middle</CardHeader>
        <CardBody>Nobody said where the subject is, so the sun is cut off.</CardBody>
      </Card>
      <Card>
        <CardMedia src={lake} alt="" placement="start" focalPoint="left" />
        <CardHeader>The left</CardHeader>
        <CardBody>The sun is the subject, so this card keeps it.</CardBody>
      </Card>
    </Two>
  );
}

/* ─── A page with a few of them ──────────────────────────────────────────────── */

const TRIPS = [
  { name: 'Five quiet lakes', text: 'By train, 2 days' },
  { name: 'Over three hills', text: 'On foot, 4 days' },
  { name: 'Along the coast', text: 'By bike, 3 days' },
];

export function Trips({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const pictures = [useLake(), useMountains(), useLake()];
  return (
    <Box isContainer>
      <Grid columns={isNarrow ? 1 : { base: 1, medium: 3 }} gap="spacing-component-large">
        {TRIPS.slice(0, isNarrow ? 2 : 3).map(({ name, text }, index) => (
          <Card key={name} clickable href={`#trip-${index}`}>
            <CardMedia src={pictures[index]} alt="" focalPoint={index === 2 ? 'left' : undefined} />
            <CardHeader>{name}</CardHeader>
            <CardBody>
              <Paragraph as="span">{text}</Paragraph>
            </CardBody>
          </Card>
        ))}
      </Grid>
    </Box>
  );
}
