import React from 'react';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../packages/components/src/CheckboxGroup';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'One option',
    scale: 'medium',
    show: () => (
      <Checkbox checked onChange={nothing}>
        Email me
      </Checkbox>
    ),
    parts: [
      {
        name: 'Box',
        need: 'required',
        use: 'Shows if the option is on.',
        find: '.superui-checkbox__box',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what the option does.',
        find: '.superui-checkbox__label',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'A group',
    scale: 'medium',
    show: () => (
      <CheckboxGroup legend="Send updates by" value={['email']} onChange={nothing}>
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="message">Message</Checkbox>
      </CheckboxGroup>
    ),
    parts: [
      { name: 'Group label', need: 'required', use: 'Says what the options are about.', find: 'legend', side: 'top' },
      {
        name: 'Options',
        need: 'required',
        use: 'The checkboxes that belong together.',
        find: '.superui-checkbox',
        side: 'bottom',
        isEvery: true,
      },
    ],
  },
] satisfies AnatomyData;
