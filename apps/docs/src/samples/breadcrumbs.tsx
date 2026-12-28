/* The live examples on the page of Breadcrumbs. */
import React from 'react';
import { Breadcrumbs } from '../../../../packages/components/src/Breadcrumbs';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

/** The top of an article in a help center. */
export const ArticlePage = ({ name }: { name: string }) => (
  <Stack gap="spacing-component-medium">
    <Breadcrumbs
      aria-label={name}
      items={[
        { label: 'Help', href: '#help' },
        { label: 'Your account', href: '#account' },
        { label: 'Security', href: '#security' },
        { label: 'Change your password' },
      ]}
    />
    <Label size="large">Change your password</Label>
    <Paragraph>Open Settings, then press Security. You need your old password to choose a new one.</Paragraph>
  </Stack>
);
