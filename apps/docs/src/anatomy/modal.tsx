import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Input } from '../../../../packages/components/src/Input';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../../../packages/components/src/Modal';
import { OverlayCloseButton } from '../../../../packages/components/src/OverlayCloseButton';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <div className="superui-modal superui-modal--visible docs-anatomy__in-place">
        <ModalHeader onClose={nothing}>Edit address</ModalHeader>
        <ModalBody>
          <Input aria-label="City" defaultValue="Lisbon" />
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button>Save</Button>
        </ModalFooter>
      </div>
    ),
    real: () => (
      <Modal isOpen onClose={nothing}>
        <ModalHeader onClose={nothing}>Edit address</ModalHeader>
        <ModalBody>
          <Input aria-label="City" defaultValue="Lisbon" />
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button>Save</Button>
        </ModalFooter>
      </Modal>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Sits on top of the page.', find: '.superui-modal' },
      {
        name: 'Title',
        need: 'required',
        use: 'Says what the modal is for.',
        find: '.superui-modal__title',
        side: 'start',
      },
      {
        name: 'Close button',
        need: 'required',
        use: 'Closes the modal.',
        find: '.superui-modal__close',
        side: 'end',
      },
      {
        name: 'Body',
        need: 'required',
        use: 'Scrolls when there is a lot in it.',
        find: '.superui-modal__body',
        side: 'end',
      },
      {
        name: 'Footer',
        need: 'optional',
        use: 'Keeps the actions in view.',
        find: '.superui-modal__footer',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
