/* The live examples on the page of Divider. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Divider } from '../../../../packages/components/src/Divider';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

export function Meetings(): React.ReactElement {
  return (
    <Stack>
      <div>Project review, Tuesday</div>
      <Divider />
      <div>Team meeting, Friday</div>
    </Stack>
  );
}

export function FileFacts(): React.ReactElement {
  return (
    <div className="docs-variants__row">
      <span>PDF</span>
      <Divider orientation="vertical" />
      <span>2.4 MB</span>
    </div>
  );
}

/** A day in a calendar: a thick line between two big parts, and upright ones between short facts. */
export function Day({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const events = isNarrow
    ? [
        ['Today', 'Breakfast with Omar', '30 minutes', 'Café Luz'],
        ['Next week', 'Dentist', '1 hour', 'Mill Street 8'],
      ]
    : [
        ['Today', 'Project review', '1 hour', 'Room 4', 'Six people'],
        ['Next week', 'Visit from the bank', '2 hours', 'Room 1', 'Three people'],
      ];
  return (
    <Box isContainer>
      <Stack gap="spacing-component-large">
        {events.map(([time, name, ...facts], index) => (
          <React.Fragment key={time}>
            {index > 0 && <Divider weight="thick" />}
            <Label size="small" color="color-text-subtle">
              {time}
            </Label>
            <Inline justify="space-between" gap="spacing-component-medium">
              <Stack gap="spacing-component-xsmall">
                <Label size="large">{name}</Label>
                <Inline>
                  {facts.map((fact, place) => (
                    <React.Fragment key={fact}>
                      {place > 0 && <Divider orientation="vertical" isDecorative />}
                      <Paragraph as="span" size="small">
                        {fact}
                      </Paragraph>
                    </React.Fragment>
                  ))}
                </Inline>
              </Stack>
              <Button kind="secondary" size="small">
                {isNarrow ? 'Change' : 'Change the time'}
              </Button>
            </Inline>
          </React.Fragment>
        ))}
      </Stack>
    </Box>
  );
}
