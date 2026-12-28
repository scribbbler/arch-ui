import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { PageControl, type PageControlProps } from '../../../../packages/components/src/PageControl';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

/** The name is for screen readers. Every row on the page has another one. */
const Dots = ({ name, ...props }: { name: string } & Partial<PageControlProps>) => (
  <PageControl numPages={4} labels={{ pages: name, page: (number, count) => `Photo ${number} of ${count}` }} {...props} />
);

const Photo = () => <img className="docs-drawing" src={useBaseUrl('/img/components/mountains.svg')} alt="" />;

/** The first page of an introduction. */
const showFirstPage = (title: string, text: string) =>
  function FirstPage() {
    return (
      <Stack gap="spacing-component-medium" align="center">
        <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
          <Stack gap="spacing-component-small">
            <Label>{title}</Label>
            <Paragraph size="small">{text}</Paragraph>
          </Stack>
        </Box>
        <Dots name={`Introduction: ${title}`} numPages={3} />
      </Stack>
    );
  };

const NEWS = (
  <Stack gap="spacing-component-xsmall">
    <Label>Garden house</Label>
    <Paragraph size="small">Free from June to August.</Paragraph>
  </Stack>
);

export default [
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-small" align="center">
          <Dots name="Twelve photos, in a shorter row" numPages={12} defaultPage={2} maxDots={5} />
          <Paragraph size="small">3 of 12</Paragraph>
        </Stack>
      ),
      reason: 'The number says how many there are, and where people are.',
    },
    dont: {
      show: () => <Dots name="Twelve photos" numPages={12} defaultPage={2} />,
      reason: 'Nobody counts twelve dots.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Photo />
          <Inline justify="space-between" wrap={false}>
            <Button kind="secondary" size="medium" shape="circle" aria-label="Photo before" startEnhancer={<ChevronLeftIcon />} />
            <Dots name="Photos with buttons" />
            <Button kind="secondary" size="medium" shape="circle" aria-label="Next photo" startEnhancer={<ChevronRightIcon />} />
          </Inline>
        </Stack>
      ),
      reason: 'The buttons are large enough for a finger. The dots show the place.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Photo />
          <Inline justify="center">
            <Dots name="Photos without buttons" />
          </Inline>
        </Stack>
      ),
      reason: 'The dots are the only thing to press, and a thumb misses them.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {NEWS}
          <Photo />
          <Inline justify="center">
            <Dots name="Photos of the garden house" />
          </Inline>
        </Stack>
      ),
      reason: 'The dots are right below the photo, so it is clear what they change.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Inline justify="center">
            <Dots name="Dots at the top" />
          </Inline>
          {NEWS}
          <Photo />
        </Stack>
      ),
      reason: 'At the top, the dots seem to turn the whole page.',
    },
  },
  {
    isFull: true,
    do: {
      show: showFirstPage('See your whole week', 'All your meetings on one page.'),
      reason: 'The most useful page comes first. Many people never see another one.',
    },
    dont: {
      show: showFirstPage('Choose a color', 'Each calendar can have its own.'),
      reason: 'A small detail comes first, and people stop before the good part.',
    },
    hasBox: true,
  },
] satisfies Pair[];
