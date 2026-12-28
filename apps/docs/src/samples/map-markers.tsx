/* The live examples on the page of Map markers. */
import React, { useState } from 'react';
import { FlagIcon } from '@superuikit/icons/FlagIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { LocalFireDepartmentIcon } from '@superuikit/icons/LocalFireDepartmentIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { StorefrontIcon } from '@superuikit/icons/StorefrontIcon';
import { Grid } from '../../../../packages/components/src/Grid';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { PlaceMarker } from '../../../../packages/components/src/PlaceMarker';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';

/** A town where people choose a place. */
export function TownMap(): React.ReactElement {
  const [chosen, setChosen] = useState('Library');
  const choose = (name: string) => ({ isSelected: chosen === name, onClick: () => setChosen(name) });
  return (
    <PictureMap>
      <PlaceMarker name="Café" icon={<LocalCafeIcon />} position={{ x: 40, y: 50 }} {...choose('Café')} />
      <PlaceMarker name="Bookshop" icon={<StorefrontIcon />} position={{ x: 200, y: 215 }} {...choose('Bookshop')} />
      <PlaceMarker kind="entrance" name="North door" position={{ x: 192, y: 112 }} {...choose('North door')} />
      <MapMarker hasOutline label="Library" position={{ x: 192, y: 76 }} {...choose('Library')} />
      <MapMarker hasOutline label="Museum" position={{ x: 60, y: 240 }} {...choose('Museum')} />
    </PictureMap>
  );
}

export function MarkerContent(): React.ReactElement {
  return (
    <PictureMap>
      <MapMarker hasOutline label="Library" position={{ x: 60, y: 76 }} />
      <MapMarker
        hasOutline
        aria-label="Fire station"
        icon={<LocalFireDepartmentIcon />}
        caption="Fire station"
        position={{ x: 160, y: 70 }}
      />
      <MapMarker hasOutline label="Parking" badge={3} badgeLabel="3 spaces left" position={{ x: 260, y: 76 }} />
      <MapMarker
        hasOutline
        label="4.8"
        aria-label="Hotel, 4.8 stars"
        endEnhancer={<StarIcon />}
        position={{ x: 60, y: 170 }}
      />
      <MapMarker
        hasOutline
        aria-label="Second fire station"
        icon={<LocalFireDepartmentIcon />}
        stem="long"
        position={{ x: 160, y: 180 }}
      />
      <MapMarker hasOutline variant="muted" label="Closed" position={{ x: 260, y: 170 }} />
    </PictureMap>
  );
}

const SPOTS = [
  [76, 70],
  [64, 130],
  [146, 54],
  [150, 118],
  [196, 60],
  [214, 150],
  [272, 76],
  [58, 210],
  [114, 226],
  [190, 262],
  [268, 226],
  [280, 130],
];

export function CrowdedMap(): React.ReactElement {
  const [chosen, setChosen] = useState(4);
  return (
    <PictureMap>
      {SPOTS.map(([x, y], index) => {
        const isCafe = index % 3 !== 0;
        const name = `${isCafe ? 'Café' : 'Bookshop'} ${index + 1}`;
        return (
          <MapMarker
            key={name}
            hasOutline
            aria-label={name}
            position={{ x, y }}
            onClick={() => setChosen(index)}
            {...(index === chosen
              ? { label: name, isSelected: true }
              : { size: isCafe ? 'xsmall' : 'xxsmall', shape: isCafe ? 'circle' : 'square' })}
          />
        );
      })}
    </PictureMap>
  );
}

export function Stems(): React.ReactElement {
  const stems = ['pointer', 'short', 'medium', 'long', 'none'] as const;
  return (
    <PictureMap>
      {stems.map((stem, index) => (
        <MapMarker
          key={stem}
          hasOutline
          aria-label={`Fire station, ${stem === 'none' ? 'no' : stem} stem`}
          icon={<LocalFireDepartmentIcon />}
          stem={stem}
          position={{ x: 40 + index * 62, y: 150 }}
        />
      ))}
    </PictureMap>
  );
}

export function OwnColors(): React.ReactElement {
  return (
    <PictureMap>
      <MapMarker hasOutline label="Library" position={{ x: 60, y: 100 }} />
      <MapMarker
        hasOutline
        label="Open day"
        colors={{ background: '#7A1F1F', text: '#FFFFFF' }}
        position={{ x: 170, y: 100 }}
      />
      <MapMarker hasOutline label="Museum" position={{ x: 275, y: 100 }} />
    </PictureMap>
  );
}

/** A marker that people drag. The words below follow when they let go. */
export function MeetingPoint(): React.ReactElement {
  const [at, setAt] = useState({ x: 160, y: 150 });
  const [saved, setSaved] = useState(at);
  const where = `${saved.x < 236 ? 'West' : 'East'} side, ${saved.y < 166 ? 'north' : 'south'} of the river`;
  return (
    <Stack gap="spacing-component-medium">
      <PictureMap>
        <MapMarker
          hasOutline
          aria-label="Meeting point"
          icon={<FlagIcon />}
          isDraggable
          position={at}
          onPositionChange={setAt}
          onMoveEnd={setSaved}
          positionText={where}
        />
      </PictureMap>
      <Paragraph>Meeting point: {where}</Paragraph>
    </Stack>
  );
}

const BRANCHES = [
  { name: 'City library', note: 'open until 8 PM', position: { x: 78, y: 90 } },
  { name: 'Harbor library', note: 'open until 6 PM', position: { x: 236, y: 150 } },
  { name: 'Park library', note: 'closed today', position: { x: 128, y: 262 } },
];

/** The same places in a list and on a map. Both follow each other. */
export function LibraryFinder({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [chosen, setChosen] = useState(BRANCHES[0].name);
  const map = (
    <PictureMap>
      {BRANCHES.map(({ name, note, position }) => (
        <MapMarker
          key={name}
          hasOutline
          label={name}
          size="small"
          variant={note.startsWith('closed') ? 'muted' : 'default'}
          position={position}
          isSelected={chosen === name}
          onClick={() => setChosen(name)}
        />
      ))}
    </PictureMap>
  );
  const list = (
    <RadioGroup
      legend="Where do you want to pick up your books?"
      name={isNarrow ? 'narrow-library' : 'wide-library'}
      value={chosen}
      onChange={setChosen}
    >
      {BRANCHES.map(({ name, note }) => (
        <Radio key={name} value={name}>
          {name}, {note}
        </Radio>
      ))}
    </RadioGroup>
  );
  return isNarrow ? (
    <Stack gap="spacing-component-large">
      {map}
      {list}
    </Stack>
  ) : (
    <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
      {list}
      {map}
    </Grid>
  );
}
