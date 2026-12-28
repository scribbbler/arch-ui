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
      <div className="superui-modal superui-modal--visible superui-modal--full docs-anatomy__in-place docs-anatomy__screen">
        <ModalHeader onClose={nothing}>New project</ModalHeader>
        <ModalBody>
          <Input aria-label="Name" defaultValue="Website" />
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button>Create</Button>
        </ModalFooter>
      </div>
    ),
    real: () => (
      <Modal isOpen size="full" onClose={nothing}>
        <ModalHeader onClose={nothing}>New project</ModalHeader>
        <ModalBody>
          <Input aria-label="Name" defaultValue="Website" />
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button>Create</Button>
        </ModalFooter>
      </Modal>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Fills the whole screen.',
        find: '.superui-modal--full',
      },
      {
        name: 'Title',
        need: 'required',
        use: 'Says what this step is for.',
        find: '.superui-modal__title',
        side: 'start',
      },
      {
        name: 'Close button',
        need: 'required',
        use: 'Takes people back.',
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
