/*
 * The live examples on the page of Screen readers. The pages Accessibility and Alternative text use
 * `Heard` too, and so do the do and don't pairs.
 */
import React, { useState } from 'react';
import { VolumeUpIcon } from '@superuikit/icons/VolumeUpIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import './screen-readers.css';

/** What a screen reader says, as words that everyone can read here. One line for each stop. */
export function Heard({ children }: { children: string | string[] }): React.ReactElement {
  return (
    <div className="docs-screen-readers-heard">
      {[children].flat().map((words, index) => (
        <div key={index} className="docs-screen-readers-heard__line">
          <VolumeUpIcon size={20} aria-label="Heard:" />
          <span>{words}</span>
        </div>
      ))}
    </div>
  );
}

/** Three things on a page, and what people hear. */
export function SeenAndHeard(): React.ReactElement {
  const [isOn, setIsOn] = useState(true);
  const rows: [React.ReactElement, string][] = [
    [<Heading key="title" level={2} size="xsmall">Team members</Heading>, 'Team members, heading, level 2'],
    [<Inline key="button"><Button size="small">Invite someone</Button></Inline>, 'Invite someone, button'],
    [
      <Checkbox key="box" checked={isOn} onChange={() => setIsOn(!isOn)}>
        Email me about replies
      </Checkbox>,
      `Email me about replies, ${isOn ? 'checked' : 'not checked'}, checkbox`,
    ],
  ];
  return (
    <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-large" align="center">
      {rows.map(([thing, words]) => (
        <React.Fragment key={words.split(',')[0]}>
          <div>{thing}</div>
          <Heard>{words}</Heard>
        </React.Fragment>
      ))}
    </Grid>
  );
}
