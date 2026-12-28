/* The live examples on the page of Link. */
import React from 'react';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

/** A short help text, with one link in it and one below. */
export function StorageHelp(): React.ReactElement {
  return (
    <Stack gap="spacing-component-medium">
      <Label>Your storage is almost full</Label>
      <Paragraph>
        You use 9 of 10 GB. Large videos take the most room. You can <Link href="#large-files">see your largest files</Link>.
      </Paragraph>
      <Paragraph>
        <Link href="#plans">Compare the plans</Link>
      </Paragraph>
    </Stack>
  );
}
