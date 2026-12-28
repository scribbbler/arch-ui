import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Alert } from '../../../../packages/components/src/Alert';
import { Banner, type BannerProps } from '../../../../packages/components/src/Banner';
import { Box } from '../../../../packages/components/src/Box';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';
import type { Pair, PairGroups } from '../components/Pairs';

/** With a cross, unless it says otherwise. */
const show = (...banners: BannerProps[]) =>
  function Banners() {
    return (
      <Stack gap="spacing-component-small">
        {banners.map((banner, index) => (
          <Banner key={index} onClose={nothing} {...banner} />
        ))}
      </Stack>
    );
  };

const list = (
  <Stack gap="spacing-component-small">
    <Label>Opening hours</Label>
    <Paragraph size="small">Monday to Friday, 9 AM to 5 PM</Paragraph>
    <Paragraph size="small">Saturday, 10 AM to 2 PM</Paragraph>
  </Stack>
);

const closed = <Banner title="Closed on Monday" onClose={nothing}>It’s a public holiday.</Banner>;

/** A small page. The banner has space around it, or goes from edge to edge. */
const showPage = (hasSpace: boolean) =>
  function Page() {
    return (
      <Box border="color-border-default" padding={hasSpace ? 'spacing-component-large' : undefined}>
        <Stack gap="spacing-component-large">
          {closed}
          {hasSpace ? list : <Box padding="spacing-component-large">{list}</Box>}
        </Stack>
      </Box>
    );
  };

const showCard = (isStillThere: boolean) =>
  function Card() {
    return (
      <Stack gap="spacing-component-large">
        {isStillThere && (
          <Banner variant="danger" title="Your card was declined">
            Add another card.
          </Banner>
        )}
        <Stack gap="spacing-component-small">
          <Label>Payment</Label>
          <Paragraph size="small">New card, ending in 1881</Paragraph>
          <Paragraph size="small">Paid today: $45</Paragraph>
        </Stack>
      </Stack>
    );
  };

const Photo = () => <img src={useBaseUrl('/img/components/landscape.svg')} alt="" />;

const member = { title: 'Mei Tanaka joined your team', children: 'She works on design.' };
const trial = { variant: 'warning', title: 'Your trial ends on Friday' } as const;
const trialBadge = <ExampleBadge name="warning" size={40} />;

/** A banner at the top of a page, and an alert in it. */
const showBoth = (hasBadge: boolean) =>
  function Page() {
    return (
      <Stack gap="spacing-component-large">
        <Banner {...trial} illustration={hasBadge ? trialBadge : undefined} />
        <Label>Payment</Label>
        <Alert variant="danger" title="Your card has expired" />
      </Stack>
    );
  };

const hours = 'New opening hours from June';
const holiday = { title: 'Our office is closed on Monday', children: 'We answer your mail on Tuesday.' };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: {
        show: show({ title: 'Closed on Monday and Tuesday' }),
        reason: 'One banner says both things.',
      },
      dont: {
        show: show({ title: 'Closed on Monday' }, { title: 'Closed on Tuesday' }),
        reason: 'Two banners push the page down, and nobody reads both.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ title: 'This report is from March', children: 'The one from April comes on Friday.' }),
        reason: 'It’s true for the whole page, as long as people are on it.',
      },
      dont: {
        show: show({ variant: 'success', title: 'Link copied', children: 'You can paste it now.' }),
        reason: 'That was a moment ago. A toast says it, and goes away.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showCard(false), reason: 'The new card works, so the banner is gone.' },
      dont: { show: showCard(true), reason: 'The new card works, and the page still says that there’s a problem.' },
    },
  ],
  Buttons: [
    {
      isFull: true,
      do: {
        show: show({ ...trial, children: 'Your files stay.', actionText: 'Choose a plan', onAction: nothing, actionPlacement: 'below' }),
        reason: 'People can solve it right here.',
      },
      dont: {
        show: show({ ...trial, children: 'Your files stay.' }),
        reason: 'It only worries people. They have to find out what to do.',
      },
    },
    {
      isFull: true,
      do: { show: show(holiday), reason: 'People read it once, and close it.' },
      dont: { show: show({ ...holiday, onClose: undefined }), reason: 'It takes up the page all week, and nobody can close it.' },
    },
  ],
  Placement: [
    {
      isFull: true,
      isStill: true,
      do: { show: showPage(true), reason: 'With space around it, the message stands on its own.' },
      dont: { show: showPage(false), reason: 'From edge to edge, it looks like a part of the page that broke.' },
    },
  ],
  Icons: [
    {
      isFull: true,
      do: { show: show(member), reason: 'The icon says what kind of news it is.' },
      dont: {
        show: show({ ...member, picture: <Photo /> }),
        reason: 'The photo is too small to see, and pulls the eye from the words.',
      },
    },
    {
      isFull: true,
      do: { show: showBoth(false), reason: 'Both have an icon, so they belong together.' },
      dont: { show: showBoth(true), reason: 'The larger badge pulls the eye from the expired card, which is more urgent.' },
    },
  ],
  Color: [
    {
      isFull: true,
      do: { show: show({ children: hours }), reason: 'Soft blue is enough for news that can wait.' },
      dont: {
        show: show({ variant: 'danger', emphasis: 'strong', children: hours }),
        reason: 'It looks like an alarm, and nothing is wrong.',
      },
    },
  ],
};
