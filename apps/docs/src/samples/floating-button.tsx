/* The live examples on the page of Floating button. */
import React, { useState } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { LayersIcon } from '@superuikit/icons/LayersIcon';
import { Divider } from '../../../../packages/components/src/Divider';
import { FloatingButton, type FloatingButtonProps } from '../../../../packages/components/src/FloatingButton';
import { Heading } from '../../../../packages/components/src/Heading';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples, PhotoSample } from '../components/Samples';
import { Screen } from './button-dock';
import './floating-button.css';

interface Entry {
  name: string;
  words: string;
}

/** Names with a line of text, one below the other. */
export function Entries({
  title,
  entries,
  level = 4,
}: {
  title: string;
  entries: Entry[];
  level?: 2 | 4;
}): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <Heading level={level} size="xsmall">
        {title}
      </Heading>
      <Stack gap="spacing-component-medium">
        {entries.map(({ name, words }, index) => (
          <React.Fragment key={`${name}-${entries.length - index}`}>
            {index > 0 && <Divider />}
            <Stack gap="spacing-component-xsmall">
              <Label size="small">{name}</Label>
              <Paragraph size="small">{words}</Paragraph>
            </Stack>
          </React.Fragment>
        ))}
      </Stack>
    </Stack>
  );
}

export const Messages = () => (
  <Screen bar={<FloatingButton within="parent" icon={<AddIcon />} label="New message" showLabel />}>
    <Entries
      title="Messages"
      level={2}
      entries={[
        { name: 'Ada Reed', words: 'See you on Friday' },
        { name: 'Omar Haddad', words: 'The report is ready' },
      ]}
    />
  </Screen>
);

const state = (name: string, props: Partial<FloatingButtonProps>) => ({
  name,
  sample: <FloatingButton corner="none" icon={<AddIcon />} label="New task" showLabel {...props} />,
});

export function FloatingStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={3}
      items={[state('Enabled', {}), state('Loading', { isLoading: true }), state('Disabled', { disabled: true })]}
    />
  );
}

export const SeeThrough = () => (
  <PhotoSample>
    <div className="docs-floating-space" />
    <FloatingButton
      within="parent"
      corner="top-end"
      kind="neutral"
      isSeeThrough
      icon={<LayersIcon />}
      label="Layers"
    />
    <FloatingButton
      within="parent"
      corner="bottom-start"
      kind="neutral"
      isSeeThrough
      icon={<AddIcon />}
      label="Add a photo"
      showLabel
    />
    <FloatingButton within="parent" isSeeThrough icon={<EditIcon />} label="Write a note" showLabel />
  </PhotoSample>
);

export const NOTES: Entry[] = [
  { name: 'Garden', words: 'Water the tomatoes in the evening' },
  { name: 'Birthday', words: 'Lina likes books about space' },
  { name: 'Recipe', words: 'Less salt, more lemon' },
  { name: 'Trip', words: 'The train leaves at 8:12 AM' },
  { name: 'Bike', words: 'New tires before May' },
];

/** A list that scrolls below its button. */
function Notes({ name, hasWords = false }: { name: string; hasWords?: boolean }): React.ReactElement {
  const [notes, setNotes] = useState(NOTES);
  return (
    <div className="docs-floating-frame">
      <FloatingButton
        within="parent"
        icon={<EditIcon />}
        label="New note"
        showLabel={hasWords}
        onClick={() => setNotes([{ name: 'New note', words: 'What do you want to remember?' }, ...notes])}
      />
      <Screen scrollName={name}>
        <Entries title="Notes" entries={notes} />
        <div className="docs-floating-end" />
      </Screen>
    </div>
  );
}

export const NarrowNotes = () => <Notes name="Notes on a phone" />;
export const WideNotes = () => <Notes name="Notes on a computer" hasWords />;
