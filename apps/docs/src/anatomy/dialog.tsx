import React from 'react';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Dialog } from '../../../../packages/components/src/Dialog';
import { nothing, type AnatomyData, type AnatomyPart } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

const footer = (
  <div className="superui-dialog__footer">
    <Button kind="tertiary" className="superui-dialog__cancel">
      Cancel
    </Button>
    <Button kind="secondary" className="superui-dialog__alternative">
      Copy link
    </Button>
    <Button className="superui-dialog__confirm">Share</Button>
  </div>
);

/* The parts at the start are areas. The ones at the end and below are what is in them. */
const headingArea = {
  name: 'Heading area',
  need: 'required',
  use: 'Everything above the body.',
  find: '.superui-dialog__picture, .superui-dialog__illustration, .superui-dialog__icon, .superui-dialog__title',
  side: 'start',
  isEvery: true,
  isGroup: true,
} satisfies AnatomyPart;

const parts = [
  { name: 'Title', need: 'required', use: 'Asks the question.', find: '.superui-dialog__title', side: 'end' },
  {
    name: 'Body',
    need: 'optional',
    use: 'Says what will happen.',
    find: '.superui-dialog__body',
    side: 'start',
    isGroup: true,
  },
  {
    name: 'Button area',
    need: 'required',
    use: 'One to three buttons.',
    find: '.superui-dialog__footer',
    side: 'start',
    isGroup: true,
  },
  {
    name: 'Cancel button',
    need: 'optional',
    use: 'Closes it, and nothing changes.',
    find: '.superui-dialog__cancel',
    side: 'bottom',
    narrowSide: 'end',
  },
  {
    name: 'Alternative button',
    need: 'optional',
    use: 'A third way out.',
    find: '.superui-dialog__alternative',
    side: 'bottom',
    narrowSide: 'end',
  },
  {
    name: 'Confirm button',
    need: 'required',
    use: 'Does what the title asks.',
    find: '.superui-dialog__confirm',
    side: 'bottom',
    narrowSide: 'end',
  },
] satisfies AnatomyPart[];

/* It is only in the table, as the picture shows the dialog alone. */
const overlay = {
  name: 'Overlay',
  need: 'optional',
  use: 'The shade over the page. People can’t use the page under it.',
  find: '.superui-overlay',
} satisfies AnatomyPart;

const badge = <ExampleBadge name="gift" size={64} />;

export default [
  {
    caption: 'With a picture',
    width: 'medium',
    show: (picture) => (
      <div className="superui-dialog docs-anatomy__in-place">
        <div className="superui-dialog__picture">
          <img src={picture} alt="" />
        </div>
        <div className="superui-dialog__title">Share this album?</div>
        <div className="superui-dialog__body">Your whole team can see it.</div>
        {footer}
      </div>
    ),
    real: () => (
      <Dialog
        isOpen
        onClose={nothing}
        onConfirm={nothing}
        title="Share this album?"
        picture={<img src="" alt="" />}
        alternativeLabel="Copy link"
        onAlternative={nothing}
      >
        Your whole team can see it.
      </Dialog>
    ),
    parts: [
      overlay,
      headingArea,
      {
        name: 'Picture',
        need: 'optional',
        use: 'Shows what it is about, from edge to edge.',
        find: '.superui-dialog__picture',
        side: 'end',
      },
      ...parts,
    ],
  },
  {
    caption: 'With an icon',
    width: 'medium',
    show: () => (
      <div className="superui-dialog docs-anatomy__in-place">
        <span className="superui-dialog__icon">
          <ShareIcon />
        </span>
        <div className="superui-dialog__title">Share this file?</div>
        <div className="superui-dialog__body">Your whole team can see it.</div>
        {footer}
      </div>
    ),
    real: () => (
      <Dialog
        isOpen
        onClose={nothing}
        onConfirm={nothing}
        title="Share this file?"
        icon={<ShareIcon />}
        alternativeLabel="Copy link"
        onAlternative={nothing}
      >
        Your whole team can see it.
      </Dialog>
    ),
    parts: [
      overlay,
      headingArea,
      {
        name: 'Icon',
        need: 'optional',
        use: 'Sets the tone at a glance.',
        find: '.superui-dialog__icon',
        side: 'end',
      },
      ...parts,
    ],
  },
  {
    caption: 'With a badge',
    width: 'medium',
    show: () => (
      <div className="superui-dialog docs-anatomy__in-place">
        <span className="superui-illustration-slot superui-illustration-slot--large superui-dialog__illustration">{badge}</span>
        <div className="superui-dialog__title">Share this gift?</div>
        <div className="superui-dialog__body">Your whole team can see it.</div>
        {footer}
      </div>
    ),
    real: () => (
      <Dialog
        isOpen
        onClose={nothing}
        onConfirm={nothing}
        title="Share this gift?"
        illustration={badge}
        alternativeLabel="Copy link"
        onAlternative={nothing}
      >
        Your whole team can see it.
      </Dialog>
    ),
    parts: [
      overlay,
      headingArea,
      {
        name: 'Badge',
        need: 'optional',
        use: 'A small drawing of the subject, for news and friendly questions.',
        find: '.superui-dialog__illustration',
        side: 'end',
      },
      ...parts,
    ],
  },
] satisfies AnatomyData;
