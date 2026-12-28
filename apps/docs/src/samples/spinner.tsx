/* The live examples on the page of Spinner. */
import React, { useState } from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Spinner, type SpinnerSize } from '../../../../packages/components/src/Spinner';
import { Stack } from '../../../../packages/components/src/Stack';
import ExamplePicture from '../components/ExamplePicture';

/** A circle with its words. People who listen hear them once. */
export function Waiting({ words, size = 'small' }: { words: string; size?: SpinnerSize }): React.ReactElement {
  return (
    <Inline gap="spacing-component-small" wrap={false}>
      <Spinner size={size} aria-label={words} />
      <Paragraph size={size === 'xsmall' ? 'small' : 'medium'} aria-hidden="true">
        {words}
      </Paragraph>
    </Inline>
  );
}

export const Messages = () => <Waiting words="Loading messages" size="medium" />;

export const InSize = ({ size, name }: { size: SpinnerSize; name: string }) => (
  <ExamplePicture label={name}>
    <Spinner size={size} aria-label="Loading" />
  </ExamplePicture>
);

const MESSAGES = [
  { name: 'Ada Reed', words: 'The contract is signed.' },
  { name: 'Omar Haddad', words: 'See you at 10.' },
  { name: 'Mei Tanaka', words: 'I sent you the photos.' },
];

/** Older messages load at the end of the list. */
export function OlderMessages({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [isLoading, setIsLoading] = useState(true);
  const messages = isLoading ? MESSAGES.slice(0, 2) : MESSAGES;
  return (
    <Stack gap="spacing-component-large">
      <Box
        border={isNarrow ? 'color-border-default' : undefined}
        radius="radius-component-large"
        padding={isNarrow ? 'spacing-component-large' : undefined}
      >
        <Stack gap="spacing-component-large">
          {messages.map(({ name, words }) => (
            <Inline key={name} gap="spacing-component-medium" wrap={false}>
              <Avatar name={name} />
              <Stack gap="spacing-component-xsmall">
                <Label>{name}</Label>
                <Paragraph size="small" color="color-text-subtle">
                  {words}
                </Paragraph>
              </Stack>
            </Inline>
          ))}
          {isLoading && <Waiting words="Loading older messages" />}
        </Stack>
      </Box>
      <Inline>
        <Button size="small" kind="secondary" onClick={() => setIsLoading(!isLoading)}>
          {isLoading ? 'Finish loading' : 'Load again'}
        </Button>
      </Inline>
    </Stack>
  );
}
