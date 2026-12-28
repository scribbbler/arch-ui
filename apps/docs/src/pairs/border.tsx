import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tile } from '../../../../packages/components/src/Tile';
import { TileGroup } from '../../../../packages/components/src/TileGroup';
import type { Pair } from '../components/Pairs';
import { Field } from '../samples/form-field';
import '../samples/border.css';

const SETTINGS = [
  { name: 'Messages', items: ['Email', 'Phone'] },
  { name: 'Privacy', items: ['Profile photo', 'Last visit'] },
];

const Settings = (): React.ReactElement => (
  <Stack gap="spacing-component-xlarge">
    {SETTINGS.map(({ name, items }) => (
      <Stack key={name} gap="spacing-component-small">
        <Label>{name}</Label>
        {items.map((item) => (
          <Paragraph key={item} size="small">
            {item}
          </Paragraph>
        ))}
      </Stack>
    ))}
  </Stack>
);

const box = (children: React.ReactNode, key?: string) => (
  <Box key={key} border="color-border-default" radius="radius-component-medium" padding="spacing-component-small">
    {children}
  </Box>
);

const SettingsInBoxes = (): React.ReactElement =>
  box(
    <Stack gap="spacing-component-small">
      {SETTINGS.map(({ name, items }) =>
        box(
          <Stack gap="spacing-component-small">
            <Label>{name}</Label>
            {items.map((item) => box(<Paragraph size="small">{item}</Paragraph>, item))}
          </Stack>,
          name,
        ),
      )}
    </Stack>,
  );

const ROOMS = ['Garden', 'Library', 'Kitchen', 'Roof'];

const rooms = (
  <Grid columns={2} gap="spacing-component-small">
    {ROOMS.map((room) => (
      <Tile key={room} value={room} label={room} />
    ))}
  </Grid>
);

const OneRoom = (): React.ReactElement => (
  <TileGroup legend="Where do we meet?" defaultValue="Library">
    {rooms}
  </TileGroup>
);

const AllRooms = (): React.ReactElement => (
  <TileGroup legend="Where can we meet?" multiple defaultValue={ROOMS}>
    {rooms}
  </TileGroup>
);

const FieldWithWords = (): React.ReactElement => (
  <Field label="Website" error="Use a dot, not a comma.">
    <Input defaultValue="example,com" />
  </Field>
);

const FieldWithoutWords = (): React.ReactElement => (
  <FormControl invalid>
    <FormLabel>Website</FormLabel>
    <Input defaultValue="example,com" />
  </FormControl>
);

const showLinks = (hasRing: boolean) => () => (
  <Inline gap="spacing-component-xlarge">
    {['Prices', 'Help', 'Contact'].map((name) => (
      <span key={name} className={hasRing && name === 'Help' ? 'docs-border-focused' : undefined}>
        <Link href="#border">{name}</Link>
      </span>
    ))}
  </Inline>
);

export default [
  {
    isFull: true,
    do: { show: () => <Settings />, reason: 'Only space between the two groups, and everyone sees them.' },
    dont: { show: () => <SettingsInBoxes />, reason: 'A box in a box in a box. People see lines before they see words.' },
    hasBox: true,
  },
  {
    isFull: true,
    do: { show: () => <OneRoom />, reason: 'One thick line, so people see right away what is chosen.' },
    dont: { show: () => <AllRooms />, reason: 'All four are chosen from the start. Every line is thick, and nothing stands out.' },
  },
  {
    isFull: true,
    do: { show: () => <FieldWithWords />, reason: 'The red line says where, and the words say what to do.' },
    dont: { show: () => <FieldWithoutWords />, reason: 'Red says that something is wrong. But what?' },
    hasBox: true,
  },
  {
    isStill: true,
    do: { show: showLinks(true), reason: 'The blue ring shows that the keyboard is on “Help”.' },
    dont: { show: showLinks(false), reason: 'Somebody took the ring away. Without a mouse, nobody knows where they are.' },
  },
] satisfies Pair[];
