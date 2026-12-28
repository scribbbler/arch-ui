import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox, type CheckboxProps } from '../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../packages/components/src/CheckboxGroup';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle } from '../../../../packages/components/src/Toggle';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/checkbox.css';

/** A group that keeps what people check. */
const showGroup = (legend: string, options: string[], checked: string[] = []) =>
  function Group() {
    return (
      <CheckboxGroup legend={legend} defaultValue={checked}>
        {options.map((option) => (
          <Checkbox key={option} value={option}>
            {option}
          </Checkbox>
        ))}
      </CheckboxGroup>
    );
  };

const showOne = (label: string, props?: CheckboxProps) =>
  function One() {
    return (
      <Checkbox defaultChecked={false} {...props}>
        {label}
      </Checkbox>
    );
  };

const DAYS = ['Tuesday', 'Wednesday', 'Thursday'];
const ALBUMS = ['Birthday', 'Lisbon', 'New house'];

const showSaved = (options: React.ReactNode) => () => (
  <Stack gap="spacing-component-large">
    <Label>Weekly summary</Label>
    <Stack gap="spacing-component-medium">{options}</Stack>
    <Inline>
      <Button size="small">Save</Button>
    </Inline>
  </Stack>
);

const showChores = (labelPlacement: CheckboxProps['labelPlacement']) => () => (
  <CheckboxGroup legend="Before you leave" defaultValue={['lights']}>
    <Checkbox value="lights">Turn off the lights</Checkbox>
    <Checkbox value="windows" labelPlacement={labelPlacement}>
      Close the windows
    </Checkbox>
    <Checkbox value="alarm">Set the alarm</Checkbox>
  </CheckboxGroup>
);

const showTerms = (isTicked: boolean) => () => (
  <Stack gap="spacing-component-large">
    <Checkbox defaultChecked={isTicked}>I agree to the house rules</Checkbox>
    <Inline>
      <Button size="small">Send request</Button>
    </Inline>
  </Stack>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      do: {
        show: showSaved(
          <>
            <Checkbox defaultChecked>Tasks</Checkbox>
            <Checkbox defaultChecked={false}>Meetings</Checkbox>
          </>,
        ),
        reason: 'Nothing changes until people press “Save”.',
      },
      dont: {
        show: showSaved(
          <>
            <Toggle defaultChecked>Tasks</Toggle>
            <Toggle>Meetings</Toggle>
          </>,
        ),
        reason: 'A switch looks as if it already worked, so people leave without saving.',
      },
    },
    {
      do: {
        show: () => (
          <RadioGroup legend="Deliver on" name="checkbox-delivery" defaultValue="Tuesday">
            {DAYS.map((day) => (
              <Radio key={day} value={day}>
                {day}
              </Radio>
            ))}
          </RadioGroup>
        ),
        reason: 'Only one day is possible, and round buttons say so.',
      },
      dont: {
        show: showGroup('Deliver on', DAYS, ['Tuesday', 'Thursday']),
        reason: 'Square boxes invite people to pick two days.',
      },
    },
    {
      do: { show: showTerms(false), reason: 'People say yes themselves.' },
      dont: { show: showTerms(true), reason: 'A box that is already checked isn’t a real yes.' },
    },
  ],
  Hierarchy: [
    {
      do: {
        show: () => (
          <CheckboxGroup legend="Print" selectAllLabel="All albums" defaultValue={ALBUMS.slice(0, 2)}>
            {ALBUMS.map((album) => (
              <Checkbox key={album} value={album}>
                {album}
              </Checkbox>
            ))}
          </CheckboxGroup>
        ),
        reason: 'The dash on top says that some are checked, but not all.',
      },
      dont: {
        show: showGroup('Print', ['All albums', ...ALBUMS], ALBUMS.slice(0, 2)),
        reason: 'The empty box on top looks as if nothing is checked.',
      },
    },
    {
      do: {
        show: showGroup('Share with', ['Family', 'Friends', 'Team'], ['Team']),
        reason: 'The label says what the boxes are about.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-medium">
            {['Family', 'Friends', 'Team'].map((name) => (
              <Checkbox key={name} defaultChecked={name === 'Team'}>
                {name}
              </Checkbox>
            ))}
          </Stack>
        ),
        reason: 'People have to guess what happens to the team.',
      },
    },
  ],
  Placement: [
    {
      do: { show: showChores('end'), reason: 'All boxes are in one line, so people see at once what is left.' },
      dont: { show: showChores('start'), reason: 'The eye jumps from side to side, and a box is easy to miss.' },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <div className="docs-press-area docs-press-area--row">
            <List>
              <ListItem control={<Checkbox defaultChecked={false} />}>Olive oil</ListItem>
            </List>
          </div>
        ),
        reason: 'The colored part can be pressed, and that is the whole row.',
      },
      dont: {
        show: () => (
          <List>
            <ListItem
              endEnhancer={
                <span className="docs-press-area">
                  <Checkbox />
                </span>
              }
            >
              Olive oil
            </ListItem>
          </List>
        ),
        reason: 'Only the small box works. With a finger, it is easy to miss.',
      },
      hasBox: true,
    },
  ],
};

export const content: PairGroups = {
  Labels: [
    {
      do: {
        show: showGroup('Bring to the picnic', ['Bread', 'Cheese', 'Fruit'], ['Bread']),
        reason: 'All options are things, so people read them fast.',
      },
      dont: {
        show: showGroup('Bring to the picnic', ['Bread', 'I’ll bring cheese', 'No fruit'], ['Bread']),
        reason: 'A thing, a sentence and a “no” take longer to compare.',
      },
    },
    {
      do: { show: showOne('Remind me', { defaultChecked: true }), reason: 'The label says what a check mark does.' },
      dont: {
        show: showOne('Don’t remind me', { defaultChecked: true }),
        reason: 'A check mark that turns something off is hard to follow.',
      },
    },
  ],
  'Group labels': [
    {
      do: {
        show: showGroup('Remind me on these days', ['Monday', 'Friday'], ['Monday']),
        reason: 'It is a complete thought, also for people who only hear it.',
      },
      dont: {
        show: showGroup('Remind me on', ['Monday', 'Friday'], ['Monday']),
        reason: 'It only makes sense with the words below, and can’t be translated well.',
      },
    },
  ],
};
