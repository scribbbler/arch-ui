import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import type { Pair } from '../components/Pairs';
import { Field } from '../samples/form-field';
import '../samples/corner-radius.css';

const showCabin = (isMixed: boolean) =>
  function Cabin() {
    return (
      <Box
        className={isMixed ? 'docs-corner-radius-sharp' : undefined}
        border="color-border-control"
        radius="radius-component-large"
        padding="spacing-component-small"
      >
        <Stack gap="spacing-component-small">
          <img
            className={`docs-corner-radius-photo${isMixed ? ' docs-corner-radius-photo--round' : ''}`}
            src={useBaseUrl('/img/components/landscape.svg')}
            alt=""
          />
          <Label>Cabin by the lake</Label>
        </Stack>
      </Box>
    );
  };

const showSignIn = (isMixed: boolean) => () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Stack gap="spacing-component-large">
      <div className={isMixed ? 'docs-corner-radius-sharp' : undefined}>
        <Field label="Email">
          <Input type="email" />
        </Field>
      </div>
      <Button fullWidth shape={isMixed ? 'pill' : undefined}>
        Sign in
      </Button>
    </Stack>
  </Box>
);

const showKettle = (isPill: boolean) => () => (
  <Stack gap="spacing-component-small" align="start">
    <Tag size="large" variant={isPill ? 'primary' : undefined} emphasis={isPill ? 'strong' : undefined} className={isPill ? 'docs-corner-radius-pill' : undefined}>
      New
    </Tag>
    <Label>Travel kettle</Label>
    <Paragraph size="small">€38, in stock</Paragraph>
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: showCabin(false), reason: 'The photo is a little less round than the card. The two lines follow each other.' },
    dont: { show: showCabin(true), reason: 'Very round inside, sharp outside. In each corner is an odd empty space.' },
  },
  {
    isFull: true,
    do: { show: showSignIn(false), reason: 'The field and the button have the same corners, and belong together.' },
    dont: { show: showSignIn(true), reason: 'A sharp field, a round button and a soft card look like three products.' },
  },
  {
    isFull: true,
    do: { show: showKettle(false), reason: 'Small corners and a quiet color. It is a tag, and nobody tries to press it.' },
    dont: { show: showKettle(true), reason: 'Round and strong, like a button. People press it, and nothing happens.' },
  },
] satisfies Pair[];
