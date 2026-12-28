/* The live examples on the page of Banner. */
import React, { useState } from 'react';
import { Banner, type BannerProps } from '../../../../packages/components/src/Banner';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Divider } from '../../../../packages/components/src/Divider';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';
import ExamplePicture from '../components/ExamplePicture';

/** A banner that people can close, and bring back here. */
function Hideable(banner: BannerProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(true);
  if (isOpen) return <Banner {...banner} onClose={() => setIsOpen(false)} />;
  return (
    <Inline>
      <Button kind="secondary" size="small" onClick={() => setIsOpen(true)}>
        Show the banner again
      </Button>
    </Inline>
  );
}

export const ClosedOnMonday = () => (
  <Hideable title="Our office is closed on Monday" actionText="See dates" onAction={nothing}>
    You can still place orders. We send them on Tuesday.
  </Hideable>
);

const TYPES = [
  { variant: 'info', badge: 'information', title: 'Version 2 is here', children: 'It opens faster.' },
  { variant: 'success', badge: 'success', title: 'All files are saved', children: 'You can close this page.' },
  { variant: 'warning', badge: 'warning', title: 'Plan ends soon', children: 'Renew it by May 2.' },
  { variant: 'danger', badge: 'error', title: 'Payment failed', children: 'Use another card.' },
] as const;

const showBadges = (emphasis: 'soft' | 'strong') => (
  <ExamplePicture label={`An info, a success, a warning and a danger banner, each with its own badge, in the ${emphasis} look`}>
    <Stack gap="spacing-component-small">
      {TYPES.map(({ badge, ...banner }) => (
        <Banner key={badge} {...banner} emphasis={emphasis} illustration={<ExampleBadge name={badge} size={40} />} />
      ))}
    </Stack>
  </ExamplePicture>
);

/** All types with the badge of their status. */
export const StatusBadges = [
  { name: 'Soft', sample: showBadges('soft') },
  { name: 'Strong', sample: showBadges('strong') },
];

/* In the table of types. A real banner would be read aloud. */
const inTable = (label: string, variant: BannerProps['variant'], words: string) => () => (
  <ExamplePicture label={label}>
    <Banner variant={variant}>{words}</Banner>
  </ExamplePicture>
);

export const Info = inTable('An info banner', 'info', 'Version 2 is here');
export const Success = inTable('A success banner', 'success', 'Order placed');
export const Warning = inTable('A warning banner', 'warning', 'Plan ends soon');
export const Danger = inTable('A danger banner', 'danger', 'Payment failed');

export const Strong = () => (
  <Banner variant="warning" emphasis="strong">
    Your plan ends tomorrow.
  </Banner>
);

export const TwoActions = () => (
  <Banner
    variant="warning"
    title="Your plan ends on Friday"
    actionText="Renew"
    onAction={nothing}
    secondaryActionText="Compare plans"
    onSecondaryAction={nothing}
    actionPlacement="below"
  >
    You keep all your files when you renew.
  </Banner>
);

export const WithBadge = () => (
  <Banner
    illustration={<ExampleBadge name="gift" size={40} />}
    title="You can now share a folder"
    actionText="Try it"
    onAction={nothing}
  >
    Open a folder and press Share.
  </Banner>
);

/** A laptop and a phone, in the colors of the theme. */
const Devices = () => (
  <svg viewBox="0 0 64 64" role="img" aria-label="A laptop and a phone">
    <rect width="64" height="64" fill="var(--color-background-subtle)" />
    <path d="M12 18h34v24H12zM8 44h36v4H8z" fill="var(--color-icon-info)" />
    <path d="M42 26h14v24H42z" fill="var(--color-icon-default)" />
  </svg>
);

export const WithPicture = () => (
  <Banner
    picture={<Devices />}
    title="New: work on two screens"
    actionText="See how it works"
    onAction={nothing}
    actionPlacement="below"
  >
    Start on your laptop, and go on with your phone.
  </Banner>
);

const REPORTS = [
  { name: 'Sales', words: 'Updated today at 8 AM' },
  { name: 'Visitors', words: 'Updated today at 8 AM' },
];

/** A page of reports, with a banner that is about all of them. */
export function Reports({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <Box
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack gap="spacing-component-large">
        <Hideable
          title="New reports come later on Friday"
          actionText="See the plan"
          onAction={nothing}
          actionPlacement={isNarrow ? 'below' : 'beside'}
        >
          We move to a faster server. Your old reports stay where they are.
        </Hideable>
        <Heading level={4} size="small">
          Reports
        </Heading>
        {REPORTS.map(({ name, words }) => (
          <Stack key={name} gap="spacing-component-large">
            <Stack gap="spacing-component-xsmall">
              <Label>{name}</Label>
              <Paragraph size="small" color="color-text-subtle">
                {words}
              </Paragraph>
            </Stack>
            <Divider />
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
