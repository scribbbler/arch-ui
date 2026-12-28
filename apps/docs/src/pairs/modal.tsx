import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import type { Pair, PairGroups } from '../components/Pairs';
import { DialogDrawing, field, fields, LoseChanges, ModalDrawing, twoButtons, Window } from '../samples/modal';

const editProject = <ModalDrawing title="Edit project" buttons={twoButtons('Cancel', 'Save project')}>{field('Project name', 'Website')}</ModalDrawing>;

const application = fields(field('Name', 'Ada Reed'), field('Email', 'ada@example.com'), field('Phone number'), field('City'));

const invite = (isWrong: boolean) => (
  <ModalDrawing title="Add a member" buttons={twoButtons('Cancel', 'Add member')}>
    <FormControl invalid={isWrong}>
      <FormLabel>Email</FormLabel>
      <Input defaultValue="omar@example" />
      <FormErrorMessage>Add the end, such as .com.</FormErrorMessage>
    </FormControl>
  </ModalDrawing>
);

const report = (name: string, what: string) => fields(field('Title', name), field('What happened', what));

const rules = [
  'Lock the door when you leave last.',
  'Write your name on food in the fridge.',
  'Book a room for calls.',
  'Turn off the lights.',
  'Tell us when paper runs out.',
  'Bring back what you borrow.',
].map((rule) => <Paragraph key={rule}>{rule}</Paragraph>);

const agree = <Button>Accept rules</Button>;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <ModalDrawing title="Edit event" buttons={twoButtons('Cancel', 'Save event')}>
            {fields(field('Name', 'Team lunch'), field('Day', 'Tuesday'), field('Place', 'Large room'))}
          </ModalDrawing>
        ),
        reason: 'A few fields need room, and saving ends the task.',
      },
      dont: {
        show: () => (
          <ModalDrawing title="Event" buttons={twoButtons('Cancel', 'Delete event', true)}>
            Delete this event?
          </ModalDrawing>
        ),
        reason: 'One question needs no window with a header and a body. Use a dialog.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Window isLow>
            <ModalDrawing isFull title="Apply for a job, step 1 of 4" buttons={<Button>Next</Button>}>
              {application}
            </ModalDrawing>
          </Window>
        ),
        reason: 'A task with several steps fills the window, so each step has room.',
      },
      dont: {
        show: () => (
          <Window isLow isDark page={<Paragraph>Open jobs</Paragraph>}>
            <div className="docs-window__middle">
              <ModalDrawing title="Apply for a job, step 1 of 4" buttons={<Button>Next</Button>}>
                {application}
              </ModalDrawing>
            </div>
          </Window>
        ),
        reason: 'Four steps in a small panel are a squeeze, and people see little of each.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <ModalDrawing title="New invoice" buttons={twoButtons('Cancel', 'Create invoice')}>
            {fields(field('Amount', '€120'), field('Name of the new client'), field('Email of the new client'))}
          </ModalDrawing>
        ),
        reason: 'The new client is a part of the same modal, so there is one thing to finish.',
      },
      dont: {
        show: () => (
          <div className="docs-guidance__over">
            <ModalDrawing title="New invoice" buttons={twoButtons('Cancel', 'Create invoice')}>
              {fields(field('Amount', '€120'), field('Client'), field('Due date'))}
            </ModalDrawing>
            <ModalDrawing title="New client" buttons={twoButtons('Cancel', 'Add client')}>
              {field('Name')}
            </ModalDrawing>
          </div>
        ),
        reason: 'A modal on top of a modal hides where people came from.',
      },
    },
  ],
  Buttons: [
    {
      isFull: true,
      isStill: true,
      do: { show: () => editProject, reason: 'The cross and “Cancel” both lead out, so nobody has to look for it.' },
      dont: {
        show: () => (
          <ModalDrawing title="Edit project" hasCross={false} buttons={<Button>Save project</Button>}>
            {field('Project name', 'Website')}
          </ModalDrawing>
        ),
        reason: 'With only “Save project”, people think that they are locked in.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Window isLow isDark>
            <div className="docs-window__middle">
              <ModalDrawing title="Office rules" buttons={agree}>{fields(...rules)}</ModalDrawing>
            </div>
          </Window>
        ),
        reason: 'Only the middle scrolls. The title and the button stay in view.',
      },
      dont: {
        show: () => (
          <Window isLow isDark>
            <div className="docs-window__middle">
              <ModalDrawing title="Office rules">{fields(...rules, agree)}</ModalDrawing>
            </div>
          </Window>
        ),
        reason: 'The button is out of sight below the text, and people wonder what to do.',
      },
    },
  ],
  Feedback: [
    {
      isFull: true,
      isStill: true,
      do: { show: () => invite(true), reason: 'The mistake is right below the field that people have to change.' },
      dont: {
        show: () => (
          <div className="docs-guidance__over">
            {invite(false)}
            <DialogDrawing title="That email is wrong" buttons={<Button>OK</Button>} />
          </div>
        ),
        reason: 'The message covers the field, and is gone when people start to fix it.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <div className="docs-guidance__over">
            <ModalDrawing title="Report a problem" buttons={twoButtons('Cancel', 'Send report')}>
              {report('Broken printer', 'It stops after one page')}
            </ModalDrawing>
            <LoseChanges />
          </div>
        ),
        reason: 'A press beside the modal asks first. “Keep editing” brings people back to their words.',
      },
      dont: {
        show: () => (
          <ModalDrawing title="Report a problem" buttons={twoButtons('Cancel', 'Send report')}>
            {report('', '')}
          </ModalDrawing>
        ),
        reason: 'One press beside the modal, and people start again with empty fields.',
      },
    },
  ],
};

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      isStill: true,
      do: { show: () => editProject, reason: 'The title names the task, and the button ends the same task.' },
      dont: {
        show: () => (
          <ModalDrawing title="Form" buttons={twoButtons('Cancel', 'OK')}>
            {field('Project name', 'Website')}
          </ModalDrawing>
        ),
        reason: 'Neither the title nor the button says what will change.',
      },
    },
  ],
};
