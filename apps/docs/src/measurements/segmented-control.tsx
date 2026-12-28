import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { SegmentedControl, type SegmentedControlSize } from '../../../../packages/components/src/SegmentedControl';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <SegmentedControl
      size={value as SegmentedControlSize}
      aria-label={name}
      activeId="list"
      onChange={nothing}
      options={[
        { id: 'list', label: 'Files' },
        { id: 'map', label: 'Map' },
      ]}
    />
  ),
  show: (size) => (
    <SegmentedControl
      className="docs-anatomy__edged"
      size={size as SegmentedControlSize}
      aria-label="View"
      activeId="list"
      onChange={nothing}
      options={[
        { id: 'list', label: 'Files', artwork: <FolderIcon filled /> },
        { id: 'map', label: 'Map' },
      ]}
    />
  ),
  scale: 'large',
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-segmented-control.superui-segmented-control--{size}',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Around the segments',
      find: '.superui-segmented-control.superui-segmented-control--{size}',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-segmented-control.superui-segmented-control--{size} .superui-segmented-control__label-block',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-segmented-control.superui-segmented-control--{size} .superui-segmented-control__segment:last-child span',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-segmented-control.superui-segmented-control--{size} .superui-segmented-control__segment:last-child span',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-segmented-control.superui-segmented-control--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
