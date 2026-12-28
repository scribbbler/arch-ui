/* The live examples on the page of Full-screen modal. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../../../packages/components/src/Modal';
import { OverlayCloseButton } from '../../../../packages/components/src/OverlayCloseButton';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';

const TITLE = 'Five quiet lakes';

export function EditArticle(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(TITLE);
  const close = () => {
    setIsOpen(false);
    setName(TITLE);
  };
  return (
    <>
      <Button kind="secondary" onClick={() => setIsOpen(true)}>
        Edit on a full screen
      </Button>
      <Modal isOpen={isOpen} onClose={close} size="full" hasUnsavedChanges={name !== TITLE}>
        <ModalHeader onClose={close}>Edit article</ModalHeader>
        <ModalBody>
          <FormControl>
            <FormLabel>Title</FormLabel>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button onClick={close}>Save article</Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

const START = 'We moved to a larger office, and two people joined the team.';

/** A long text that people open, change and save. The page shows what is new. */
export function YearlyReport(): React.ReactElement {
  const [saved, setSaved] = useState(START);
  const [text, setText] = useState(START);
  const [isOpen, setIsOpen] = useState(false);
  const close = () => {
    setIsOpen(false);
    setText(saved);
  };
  return (
    <Stack gap="spacing-component-large">
      <Stack gap="spacing-component-xsmall">
        <Label>Yearly report</Label>
        <Paragraph color="color-text-subtle">{saved}</Paragraph>
      </Stack>
      <Inline>
        <Button kind="secondary" onClick={() => setIsOpen(true)}>
          Write
        </Button>
      </Inline>
      <Modal isOpen={isOpen} onClose={close} size="full" hasUnsavedChanges={text !== saved}>
        <ModalHeader onClose={close}>Yearly report</ModalHeader>
        <ModalBody>
          <FormControl>
            <FormLabel>What happened this year</FormLabel>
            <Textarea rows={12} value={text} onChange={(event) => setText(event.target.value)} />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button
            onClick={() => {
              setSaved(text);
              setIsOpen(false);
            }}
          >
            Save report
          </Button>
        </ModalFooter>
      </Modal>
    </Stack>
  );
}
