import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { CallIcon } from '@superuikit/icons/CallIcon';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { WandStarsIcon } from '@superuikit/icons/WandStarsIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button, type ButtonProps } from '../../../../packages/components/src/Button';
/* Its styles, for the drawing below. A real one would open over the page. */
import '../../../../packages/components/src/Dialog';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { Toast } from '../../../../packages/components/src/Toast';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (...buttons: ButtonProps[]) =>
  function Buttons() {
    return (
      <Inline gap="spacing-component-small">
        {buttons.map((button, index) => (
          <Button key={index} {...button} />
        ))}
      </Inline>
    );
  };

/** A panel with a title, and what is in it. */
function Panel({ title, text, children }: { title: string; text?: string; children: React.ReactNode }): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-medium" align="start">
        <Stack gap="spacing-component-xsmall">
          <Label>{title}</Label>
          {text && (
            <Paragraph size="small" color="color-text-subtle">
              {text}
            </Paragraph>
          )}
        </Stack>
        {children}
      </Stack>
    </Box>
  );
}

/** A line of text with something at the end. */
const Row = ({ children }: { children: React.ReactNode }): React.ReactElement => (
  <Inline justify="space-between" align="center" wrap={false} gap="spacing-component-large">
    {children}
  </Inline>
);

const showPanels = (second: React.ReactNode) =>
  function Panels() {
    return (
      <Stack gap="spacing-component-large">
        <Panel title="Storage" text="8 of 10 GB used">
          <Button size="small">Get more space</Button>
        </Panel>
        <Panel title="Members" text="Ada, Omar and Li">
          <Inline gap="spacing-component-small">{second}</Inline>
        </Panel>
      </Stack>
    );
  };

const showFiles = (kind: ButtonProps['kind']) =>
  function Files() {
    return (
      <Stack gap="spacing-component-medium">
        {['Budget', 'Floor plan', 'Meeting notes'].map((name) => (
          <Row key={name}>
            <Label>{name}</Label>
            <Button size="small" kind={kind} aria-label={`Download ${name}`}>
              Download
            </Button>
          </Row>
        ))}
      </Stack>
    );
  };

const showContact = (kind: ButtonProps['kind']) =>
  function Contact() {
    return (
      <Row>
        <Stack gap="spacing-component-xsmall">
          <Label>Ada Reed</Label>
          <Paragraph size="small" color="color-text-subtle">
            Finance team
          </Paragraph>
        </Stack>
        <Button kind={kind} shape="circle" startEnhancer={<CallIcon />} aria-label="Call Ada Reed" />
      </Row>
    );
  };

const showInvite = (isOpen: boolean) =>
  function Invite() {
    return (
      <Stack gap="spacing-component-large" align="start">
        <FormControl invalid={isOpen}>
          <FormLabel>Email</FormLabel>
          <Input type="email" />
          <FormErrorMessage>Add an email address.</FormErrorMessage>
        </FormControl>
        <Button disabled={!isOpen}>Send invite</Button>
      </Stack>
    );
  };

const deleteAlbum = (kind: ButtonProps['kind']) => (
  <Inline>
    <Button kind={kind}>Delete album</Button>
  </Inline>
);

const showAccount = (kind: ButtonProps['kind']) =>
  function Account() {
    return (
      <Stack gap="spacing-component-large" align="start">
        <Stack gap="spacing-component-xsmall">
          <Label>Ada Reed</Label>
          <Paragraph size="small" color="color-text-subtle">
            ada@example.com
          </Paragraph>
        </Stack>
        <Button kind={kind}>Sign out</Button>
      </Stack>
    );
  };

const showTerms = (link: React.ReactNode) =>
  function Terms() {
    return (
      <Stack gap="spacing-component-large" align="start">
        <Button>Create account</Button>
        {link}
      </Stack>
    );
  };

const showTeam = (fullWidth: boolean) =>
  function Team() {
    return (
      <Panel title="Book club" text="Meets every second Tuesday">
        <Button shape="pill" fullWidth={fullWidth}>
          Join
        </Button>
      </Panel>
    );
  };

const showEvent = (save: ButtonProps) =>
  function Event() {
    return (
      <Stack gap="spacing-component-large" align="start">
        <FormControl>
          <FormLabel>Event</FormLabel>
          <Input defaultValue="Lunch with Omar" />
        </FormControl>
        <Inline gap="spacing-component-small">
          <Button {...save} />
          <Button kind="tertiary">Cancel</Button>
        </Inline>
      </Stack>
    );
  };

const showRename = (label: string) =>
  function Rename() {
    return (
      <Panel title="Rename folder">
        <FormControl>
          <FormLabel>Name</FormLabel>
          <Input defaultValue="Holiday photos" />
        </FormControl>
        <Button>{label}</Button>
      </Panel>
    );
  };

const showAddress = (label: string) =>
  function Address() {
    return (
      <Row>
        <Stack gap="spacing-component-xsmall">
          <Label>Address</Label>
          <Paragraph size="small" color="color-text-subtle">
            12 Mill Lane
          </Paragraph>
        </Stack>
        <Button size="small" kind="secondary" aria-label="Change address">
          {label}
        </Button>
      </Row>
    );
  };

const showQuestion = (question: string, yes: ButtonProps, no: ButtonProps) =>
  function Question() {
    return (
      <Stack gap="spacing-component-large">
        <Label>{question}</Label>
        <Inline gap="spacing-component-small">
          <Button {...yes} />
          <Button kind="tertiary" {...no} />
        </Inline>
      </Stack>
    );
  };

const showSpokenName = (name: string) =>
  function SpokenName() {
    return (
      <Stack gap="spacing-component-small" align="center">
        <Button kind="secondary" shape="square" startEnhancer={<DeleteIcon />} aria-label={name} />
        <Paragraph size="small" color="color-text-subtle">
          Read aloud: “{name}, button”
        </Paragraph>
      </Stack>
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: { show: showInvite(true), reason: 'People can press it, and the message says what to add.' },
      dont: { show: showInvite(false), reason: 'The gray button doesn’t say what is missing.' },
    },
    {
      isStill: true,
      do: {
        show: showTerms(<Link href="#purpose">Read the terms</Link>),
        reason: 'A link goes to a page, and people can open it in a new tab.',
      },
      dont: {
        show: showTerms(<Button kind="secondary">Read the terms</Button>),
        reason: 'It looks as if something happens here, but it only opens a page.',
      },
    },
    {
      do: {
        show: () => (
          <Tag size="large" onRemove={nothing}>
            Report.pdf
          </Tag>
        ),
        reason: 'The cross is the only thing to press, so people know what happens.',
      },
      dont: {
        /* A button in a button is an error in HTML, so the cross is only drawn. */
        show: () => (
          <Button kind="secondary" endEnhancer={<CloseIcon />}>
            Report.pdf
          </Button>
        ),
        reason: 'Does it open the file, or remove it? One button can’t do both.',
      },
    },
  ],
  Hierarchy: [
    {
      do: {
        show: show({ children: 'Send invoice' }, { kind: 'tertiary', children: 'Cancel' }),
        reason: 'One primary button shows what to do next.',
      },
      dont: {
        show: show({ children: 'Send invoice' }, { children: 'Cancel' }),
        reason: 'With two primary buttons, neither one stands out.',
      },
    },
    {
      isFull: true,
      do: { show: showFiles('secondary'), reason: 'Quiet buttons let people read the names first.' },
      dont: { show: showFiles('primary'), reason: 'The strongest button in every row is louder than the names.' },
    },
    {
      isFull: true,
      do: {
        show: showPanels(<Button size="small">Invite someone</Button>),
        reason: 'Each panel has a task of its own, so each can have one primary button.',
      },
      dont: {
        show: showPanels(
          <>
            <Button size="small">Invite</Button>
            <Button size="small">Edit roles</Button>
          </>,
        ),
        reason: 'Two primary buttons in one panel, and nobody knows which one counts.',
      },
    },
  ],
  'Icons and words': [
    {
      do: {
        show: show({ kind: 'secondary', shape: 'square', startEnhancer: <SearchIcon />, 'aria-label': 'Search' }),
        reason: 'Everyone knows the magnifying glass.',
      },
      dont: {
        show: show({ kind: 'secondary', shape: 'square', startEnhancer: <WandStarsIcon />, 'aria-label': 'Suggest a title' }),
        reason: 'Nobody can guess that this one suggests a title.',
      },
    },
    {
      isFull: true,
      do: {
        show: showEvent({ children: 'Save event' }),
        reason: 'The button that finishes a form says what happens to it.',
      },
      dont: {
        show: showEvent({ startEnhancer: <CheckIcon />, shape: 'square', 'aria-label': 'Save event' }),
        reason: 'A check mark alone doesn’t say if it saves, sends or closes.',
      },
    },
    {
      do: {
        show: show({ kind: 'secondary', endEnhancer: <KeyboardArrowDownIcon />, children: 'Sort by' }),
        reason: 'The small arrow says that a list opens.',
      },
      dont: {
        show: show({ kind: 'secondary', children: 'Sort by' }),
        reason: 'Nothing tells people that there is a list to choose from.',
      },
    },
    {
      isFull: true,
      do: { show: showContact('secondary'), reason: 'With a background, the phone looks like something to press.' },
      dont: { show: showContact('minimal'), reason: 'Without one, it looks like decoration.' },
    },
    {
      do: {
        show: show({ kind: 'secondary', shape: 'circle', startEnhancer: <AddIcon />, 'aria-label': 'Create project' }),
        reason: 'An icon fits in a circle, in every language.',
      },
      dont: {
        show: show({ kind: 'secondary', shape: 'circle', children: 'Create' }),
        reason: 'A word doesn’t fit, and a longer one in another language even less.',
      },
    },
  ],
  Color: [
    {
      do: { show: showAccount('secondary'), reason: 'Signing out loses nothing, so the button stays calm.' },
      dont: { show: showAccount('dangerPrimary'), reason: 'Red makes people fear that something will be deleted.' },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            {deleteAlbum('dangerSecondary')}
            <div className="superui-dialog superui-dialog--danger docs-guidance__in-place">
              <div className="superui-dialog__title">Delete this album?</div>
              <div className="superui-dialog__body">You can’t get it back.</div>
              <div className="superui-dialog__footer">
                <Button kind="tertiary">Keep album</Button>
                <Button kind="dangerPrimary">Delete album</Button>
              </div>
            </div>
          </Stack>
        ),
        reason: 'It starts calm. Full red comes last, in the question before anything is gone.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            {deleteAlbum('dangerPrimary')}
            <Toast title="Album deleted" onClose={nothing} duration={0} />
          </Stack>
        ),
        reason: 'One press on a loud button, and all the photos are gone.',
      },
    },
  ],
  Size: [
    {
      do: {
        show: show({ children: 'Accept' }, { kind: 'secondary', children: 'Decline' }),
        reason: 'A finger easily hits the right one.',
      },
      dont: {
        show: () => (
          <Inline gap="spacing-component-xsmall">
            <Button size="xxsmall">Accept</Button>
            <Button size="xxsmall" kind="secondary">
              Decline
            </Button>
          </Inline>
        ),
        reason: 'On a phone, people miss it, or press the one beside it.',
      },
    },
    {
      isFull: true,
      do: { show: showTeam(false), reason: 'A pill is as wide as its words, and looks like a button.' },
      dont: { show: showTeam(true), reason: 'From edge to edge, a pill looks like a bar. Use the default shape for that.' },
    },
  ],
};

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: show({ children: 'Share album' }), reason: 'One to three words fit on one line, also on a phone.' },
      dont: {
        show: show({ children: 'Share this album with all' }),
        reason: 'A whole sentence takes longer to read, and hardly fits on a phone.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Panel title="Calendar" text="See your meetings beside your tasks.">
            <Button>Connect calendar</Button>
          </Panel>
        ),
        reason: 'A verb and a thing say what happens next.',
      },
      dont: {
        show: () => (
          <Panel title="Calendar" text="See your meetings beside your tasks.">
            <Button>Get started</Button>
          </Panel>
        ),
        reason: 'It could mean anything, so people hesitate.',
      },
    },
    {
      do: { show: show({ children: 'Save changes' }), reason: 'With one capital letter, it’s quick to read.' },
      dont: { show: show({ children: 'SAVE CHANGES' }), reason: 'Capitals look like shouting, and take longer to read.' },
    },
    {
      do: { show: show({ kind: 'secondary', children: 'Add photo' }), reason: 'It’s clear, also when it’s read aloud.' },
      dont: {
        show: show({ kind: 'secondary', children: '+ Add my photo' }),
        reason: 'People hear “plus add my photo”. The sign and “my” add nothing.',
      },
    },
    {
      do: { show: show({ children: 'Pay €24.50' }), reason: 'A button always works right away, so this is enough.' },
      dont: { show: show({ children: 'Pay €24.50 now' }), reason: 'The last word makes it longer, and says nothing new.' },
    },
  ],
  'Nearby text': [
    {
      isFull: true,
      do: { show: showRename('Rename folder'), reason: 'The title and the button say the same, so people are sure.' },
      dont: { show: showRename('Apply'), reason: 'People wonder if “Apply” does what the title says.' },
    },
    {
      isFull: true,
      do: { show: showAddress('Change'), reason: 'The row says “Address”, so one verb is enough.' },
      dont: { show: showAddress('Change address'), reason: 'It says the same thing twice, and takes room from the address.' },
    },
  ],
  'Opposite actions': [
    {
      do: {
        show: showQuestion('Delete Budget?', { kind: 'dangerPrimary', children: 'Delete file' }, { children: 'Keep file' }),
        reason: 'Each button makes sense without the question.',
      },
      dont: {
        show: showQuestion('Delete Budget?', { kind: 'dangerPrimary', children: 'Yes' }, { children: 'No' }),
        reason: 'People have to read the question again to choose.',
      },
    },
    {
      do: {
        show: showQuestion('Cancel your table for Friday?', { kind: 'dangerPrimary', children: 'Cancel booking' }, { children: 'Keep booking' }),
        reason: '“Keep booking” can only mean one thing.',
      },
      dont: {
        show: showQuestion('Cancel your table for Friday?', { kind: 'dangerPrimary', children: 'Cancel booking' }, { children: 'Cancel' }),
        reason: 'Two buttons say “Cancel”, and they do opposite things.',
      },
    },
    {
      do: {
        show: showQuestion('Get reminders for tasks?', { children: 'Turn on' }, { children: 'Not now' }),
        reason: 'It’s a clear answer, and people go on.',
      },
      dont: {
        show: showQuestion('Get reminders for tasks?', { children: 'Turn on' }, { children: 'Maybe later' }),
        reason: 'People wonder if you will ask again, and when.',
      },
    },
  ],
  Icons: [
    {
      do: { show: showSpokenName('Delete photo'), reason: 'It says what the button does.' },
      dont: { show: showSpokenName('Trash can'), reason: 'It says what the picture shows, and people have to guess.' },
    },
  ],
};
