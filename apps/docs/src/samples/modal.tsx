/* The live examples on the page of Modal, and the drawings of a modal in src/pairs. The pairs are
   also read outside the site, so nothing here can come from Docusaurus. */
import React, { useRef, useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  type ModalProps,
} from '../../../../packages/components/src/Modal';
import { OverlayCloseButton } from '../../../../packages/components/src/OverlayCloseButton';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import './modal.css';

/** One field and two buttons. It asks before a change gets lost. */
export function EditProject({
  size = 'medium',
  label,
  isInTable = false,
}: {
  size?: ModalProps['size'];
  label: string;
  isInTable?: boolean;
}): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('Website');
  const close = () => {
    setIsOpen(false);
    setName('Website');
  };
  return (
    <>
      <Button kind="secondary" size={isInTable ? 'small' : undefined} onClick={() => setIsOpen(true)}>
        {label}
      </Button>
      <Modal isOpen={isOpen} onClose={close} size={size} hasUnsavedChanges={name !== 'Website'}>
        <ModalHeader onClose={close}>Edit project</ModalHeader>
        <ModalBody>
          <FormControl>
            <FormLabel>Project name</FormLabel>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button onClick={close}>Save changes</Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

/** A modal in a corner. People can use the page next to it. */
export function HelpInCorner(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <>
      <Button kind="secondary" onClick={() => setIsOpen(true)}>
        Ask for help
      </Button>
      <Modal isOpen={isOpen} onClose={close} size="small" placement="bottom-end" isBlocking={false}>
        <ModalHeader onClose={close}>Help with invoices</ModalHeader>
        <ModalBody>
          <Paragraph>Omar from support is here. You can go on with your work while he looks at it.</Paragraph>
        </ModalBody>
      </Modal>
    </>
  );
}

const EMPTY = { name: '', day: '' };

/** People add an event, and it shows up in the list behind the modal. */
export function TeamEvents(): React.ReactElement {
  const [events, setEvents] = useState([
    { name: 'Team lunch', day: 'Tuesday' },
    { name: 'Office tour', day: 'Friday' },
  ]);
  const [draft, setDraft] = useState(EMPTY);
  const [isOpen, setIsOpen] = useState(false);
  const fieldRef = useRef<HTMLInputElement>(null);
  const close = () => {
    setIsOpen(false);
    setDraft(EMPTY);
  };
  const add = () => {
    if (!draft.name.trim()) {
      fieldRef.current?.focus();
      return;
    }
    setEvents([...events, { ...draft, day: draft.day || 'Day to follow' }]);
    close();
  };
  return (
    <Stack gap="spacing-component-large">
      <List>
        {events.map(({ name, day }, index) => (
          <ListItem key={index}>
            <ListItemLabel description={day}>{name}</ListItemLabel>
          </ListItem>
        ))}
      </List>
      <Inline>
        <Button onClick={() => setIsOpen(true)}>New event</Button>
      </Inline>
      <Modal
        isOpen={isOpen}
        onClose={close}
        size="small"
        hasUnsavedChanges={Boolean(draft.name || draft.day)}
        initialFocus={fieldRef}
      >
        <ModalHeader onClose={close}>New event</ModalHeader>
        <ModalBody>
          <FormControl>
            <FormLabel>Name</FormLabel>
            <Input ref={fieldRef} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </FormControl>
          <FormControl optional>
            <FormLabel>Day</FormLabel>
            <Input value={draft.day} onChange={(event) => setDraft({ ...draft, day: event.target.value })} />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <OverlayCloseButton />
          <Button onClick={add}>Add event</Button>
        </ModalFooter>
      </Modal>
    </Stack>
  );
}

/* ─── Drawings for the do and don't pairs ────────────────────────────────────── */

/** The way back, then the main button. */
export const twoButtons = (back: string, main: string, isDanger = false) => (
  <>
    <Button kind="tertiary">{back}</Button>
    <Button kind={isDanger ? 'dangerPrimary' : 'primary'}>{main}</Button>
  </>
);

/** A field with its name, filled in or not. */
export const field = (name: string, value = '') => (
  <FormControl key={name}>
    <FormLabel>{name}</FormLabel>
    <Input defaultValue={value} />
  </FormControl>
);

export const fields = (...all: React.ReactNode[]) => (
  <Stack gap="spacing-component-medium">
    {all.map((each, index) => (
      <React.Fragment key={index}>{each}</React.Fragment>
    ))}
  </Stack>
);

/** A modal that stays where it is drawn. */
export function ModalDrawing({
  title,
  children,
  buttons,
  hasCross = true,
  isFull = false,
}: {
  title?: React.ReactNode;
  children?: React.ReactNode;
  buttons?: React.ReactNode;
  hasCross?: boolean;
  isFull?: boolean;
}): React.ReactElement {
  return (
    <div className={`superui-modal superui-modal--visible ${isFull ? 'superui-modal--full ' : ''}docs-guidance__in-place`}>
      {title && <ModalHeader onClose={hasCross ? nothing : undefined}>{title}</ModalHeader>}
      <ModalBody>{children}</ModalBody>
      {buttons && <ModalFooter>{buttons}</ModalFooter>}
    </div>
  );
}

/** A dialog that stays where it is drawn. */
export const DialogDrawing = ({
  title,
  children,
  buttons,
}: {
  title: string;
  children?: React.ReactNode;
  buttons: React.ReactNode;
}) => (
  <div className="superui-dialog docs-guidance__in-place">
    <div className="superui-dialog__title">{title}</div>
    {children && <div className="superui-dialog__body">{children}</div>}
    <div className="superui-dialog__footer">{buttons}</div>
  </div>
);

/** The question that Modal, Drawer and Sheet ask by themselves. */
export const LoseChanges = () => (
  <DialogDrawing title="Discard your changes?" buttons={twoButtons('Keep editing', 'Discard changes', true)}>
    What you changed here won’t be saved.
  </DialogDrawing>
);

/** A small window with a page, and what is on top of it. */
export function Window({
  page,
  children,
  isDark = false,
  isLow = false,
}: {
  page?: React.ReactNode;
  children?: React.ReactNode;
  /** The page is darker, because people can't use it now. */
  isDark?: boolean;
  /** Always as high, so that a long page or panel doesn't fit. */
  isLow?: boolean;
}): React.ReactElement {
  return (
    <div className={`docs-window${isLow ? ' docs-window--low' : ''}`}>
      {page && <div className="docs-window__page">{page}</div>}
      {isDark && <div className="docs-window__shade" />}
      {children}
    </div>
  );
}
