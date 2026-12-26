import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonDock } from '../../../../packages/components/src/ButtonDock';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: () => (
      <ButtonDock
        position="sticky"
        note={
          <Checkbox checked onChange={nothing}>
            I agree to the terms
          </Checkbox>
        }
        primaryAction={<Button fullWidth>Save</Button>}
        secondaryAction={
          <Button kind="secondary" fullWidth>
            Preview
          </Button>
        }
        moreActions={
          <Button kind="secondary" fullWidth>
            Share
          </Button>
        }
        dismissAction={
          <Button kind="tertiary" fullWidth>
            Cancel
          </Button>
        }
      />
    ),
    parts: [
      {
        name: 'Note',
        need: 'optional',
        use: 'Something to read or agree to first.',
        find: '.superui-button-dock__note',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Actions',
        need: 'required',
        use: 'Holds up to four buttons.',
        find: '.superui-button-dock__actions',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Primary action',
        need: 'recommended',
        use: 'The main thing to do.',
        find: '.superui-button-dock__primary .superui-button',
        side: 'end',
      },
      {
        name: 'Secondary action',
        need: 'optional',
        use: 'Another useful action.',
        find: '.superui-button-dock__secondary .superui-button',
        side: 'end',
      },
      {
        name: 'More actions',
        need: 'optional',
        use: 'One more secondary button.',
        find: '.superui-button-dock__more .superui-button',
        side: 'end',
      },
      {
        name: 'Dismiss action',
        need: 'optional',
        use: 'Lets people leave without saving.',
        find: '.superui-button-dock__dismiss .superui-button',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
