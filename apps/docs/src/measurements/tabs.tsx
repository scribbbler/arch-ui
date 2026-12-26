import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Tabs } from '../../../../packages/components/src/Tabs';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  show: () => (
    <Tabs
      aria-label="Project"
      activeValue="size-files"
      onChange={nothing}
      tabs={[
        { value: 'size-files', label: 'Files', artwork: <FolderIcon />, content: 'Three files, all up to date.' },
        { value: 'size-tasks', label: 'Tasks', content: '' },
      ]}
    />
  ),
  measures: [
    {
      name: 'Height',
      find: '.superui-tabs .superui-tabs__tab',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-tabs .superui-tabs__tab',
      property: 'padding-inline-end',
      area: 'end',
      side: 'top',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-tabs .superui-tabs__tab',
      property: 'gap',
      area: 'gap',
      side: 'top',
    },
    {
      name: 'Above the content',
      find: '.superui-tabs .superui-tabs__panel',
      property: 'padding-block-start',
      area: 'top',
      side: 'end',
    },
  ],
} satisfies MeasureDrawing;
