import React from 'react';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'One option',
    scale: 'medium',
    show: () => (
      <Radio value="a" checked name="anatomy-one" onChange={nothing}>
        Standard
      </Radio>
    ),
    parts: [
      {
        name: 'Circle',
        need: 'required',
        use: 'Shows if the option is chosen.',
        find: '.superui-radio__circle',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what the option is.',
        find: '.superui-radio__label',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'A group',
    scale: 'medium',
    show: () => (
      <RadioGroup legend="Delivery" name="anatomy-group" value="standard" onChange={nothing}>
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
      </RadioGroup>
    ),
    parts: [
      { name: 'Group label', need: 'required', use: 'Says what to choose.', find: 'legend', side: 'top' },
      {
        name: 'Options',
        need: 'required',
        use: 'The radios that belong together.',
        find: '.superui-radio',
        side: 'bottom',
        isEvery: true,
      },
    ],
  },
] satisfies AnatomyData;
