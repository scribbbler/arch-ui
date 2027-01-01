import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import type { SizeDrawing } from '../components/Anatomy/types';

/** A dialog opens on top of the page, so this is its panel. It has the same elements and classes. */
const showPanel = (size: string) => (
  <div className={`superui-dialog${size === 'medium' ? '' : ` superui-dialog--${size}`} docs-anatomy__real-width`}>
    <div className="superui-dialog__title">Share this file?</div>
    <div className="superui-dialog__body">Your whole team can see it.</div>
    <div className="superui-dialog__footer">
      <Button kind="tertiary" className="superui-dialog__cancel">
        Cancel
      </Button>
      <Button className="superui-dialog__confirm">Share</Button>
    </div>
  </div>
);

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => <div className="docs-anatomy__quarter">{showPanel(value)}</div>,
  show: (size) => showPanel(size),
  width: 'full',
  scale: 'half',
  measures: [
    {
      name: 'Width',
      find: '.superui-dialog.superui-dialog--{size}',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Padding',
      find: '.superui-dialog.superui-dialog--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'top',
    },
    { name: 'Gap', find: '.superui-dialog.superui-dialog--{size}', property: 'gap', area: 'lastGap', side: 'start' },
    {
      name: 'Corners',
      find: '.superui-dialog.superui-dialog--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
