import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { ModalBody, ModalFooter } from '../../../../packages/components/src/Modal';
import { OverlayCloseButton } from '../../../../packages/components/src/OverlayCloseButton';
import { type SizeDrawing } from '../components/Anatomy/types';

/** It has a page of its own, as it fills the whole screen. */
export const otherSizes = ['full'];

/** A modal opens on top of the page, so this is its panel. It has the same classes. The title is no heading, as this is only a picture. */
const showPanel = (size: string) => (
  <div className={`superui-modal superui-modal--visible superui-modal--${size} docs-anatomy__real-width`}>
    <header className="superui-modal__header">
      <div className="superui-modal__title">Edit address</div>
      <Button
        kind="tertiary"
        size="small"
        shape="square"
        className="superui-modal__close"
        aria-label="Close"
        startEnhancer={<CloseIcon className="superui-modal__close-icon" />}
      />
    </header>
    <ModalBody>Lisbon</ModalBody>
    <ModalFooter>
      <OverlayCloseButton />
      <Button>Save</Button>
    </ModalFooter>
  </div>
);

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
    { name: 'XLarge', value: 'xlarge' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => <div className="docs-anatomy__quarter">{showPanel(value)}</div>,
  show: (size) => showPanel(size),
  width: 'full',
  scale: 'half',
  measures: [
    {
      name: 'Widest',
      find: '.superui-modal.superui-modal--{size}',
      property: 'max-inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Padding',
      find: '.superui-modal.superui-modal--{size} .superui-modal__header',
      property: 'padding-inline-start',
      area: 'start',
      side: 'top',
    },
    {
      name: 'Corners',
      find: '.superui-modal.superui-modal--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'top',
    },
  ],
} satisfies SizeDrawing;
