import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../packages/components/src/CheckboxGroup';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { Toast } from '../../../../packages/components/src/Toast';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

/** A panel with a title, a line of text, and maybe something below. */
function Panel({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-medium" align="start">
        <Stack gap="spacing-component-xsmall">
          <Label>{title}</Label>
          {text && <Paragraph>{text}</Paragraph>}
        </Stack>
        {children}
      </Stack>
    </Box>
  );
}

const showPanel = (title: string, text?: string, button?: string) => () => (
  <Panel title={title} text={text}>
    {button && <Button size="small">{button}</Button>}
  </Panel>
);

/** Rows of a list, each with a line below its name, or something at its end. */
const showRows = (...rows: { name: string; below?: string; end?: string }[]) =>
  function Rows() {
    return (
      <List>
        {rows.map(({ name, below, end }) => (
          <ListItem key={name} endEnhancer={end && <ListItemLabel>{end}</ListItemLabel>}>
            <ListItemLabel description={below}>{name}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    );
  };

const showButtons = (back: string, main: string) => () => (
  <Inline gap="spacing-component-small">
    <Button kind="secondary">{back}</Button>
    <Button>{main}</Button>
  </Inline>
);

const showTag = (words: string) => () => <Tag size="large">{words}</Tag>;

/** The same words in two languages. The second one is what the pair is about. */
const showLanguages = (english: React.ReactNode, german: React.ReactNode) =>
  function Languages() {
    return (
      <Stack gap="spacing-component-large">
        {[
          ['English', english],
          ['German', german],
        ].map(([name, sample]) => (
          <Stack key={String(name)} gap="spacing-component-small" align="start">
            <Paragraph size="small" color="color-text-subtle">
              {name}
            </Paragraph>
            <div lang={name === 'German' ? 'de' : undefined}>{sample}</div>
          </Stack>
        ))}
      </Stack>
    );
  };

const showCalendars = (button: string, message: string) => () => (
  <Stack gap="spacing-component-large">
    <Panel title="Calendars" text="Work, family and birthdays">
      <Button size="small">{button}</Button>
    </Panel>
    <Toast variant="success" title={message} duration={0} onClose={nothing} />
  </Stack>
);

const showContact = (title: string, description: string) => () => (
  <Toast variant="success" title={title} description={description} duration={0} onClose={nothing} />
);

const showQuestion = (legend: string, ...answers: string[]) => () => (
  <CheckboxGroup legend={legend}>
    {answers.map((answer) => (
      <Checkbox key={answer} value={answer}>
        {answer}
      </Checkbox>
    ))}
  </CheckboxGroup>
);

const showUpload = (more: string) => () => (
  <Inline gap="spacing-component-small">
    <Button isLoading loadingText="Sending…">
      Send
    </Button>
    <Button kind="secondary">{more}</Button>
  </Inline>
);

const freeDelivery = <Tag size="large">Free delivery</Tag>;
const printInvoice = <Button kind="secondary">Print invoice</Button>;

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const content: PairGroups = {
  'Voice and tone': [
    {
      isFull: true,
      do: {
        show: showPanel('Your plan', 'You can change your plan at any time.'),
        reason: '“You” says who can do it, and it sounds like a person.',
      },
      dont: {
        show: showPanel('Your plan', 'Subscribers can change their plan at any time.'),
        reason: 'It is about other people. Does it count for me too?',
      },
    },
    {
      isFull: true,
      do: {
        show: () => <Alert title="Your interview is at 3 PM now" description="Omar missed his train." />,
        reason: 'The news comes first. The rest is for those who want to know why.',
      },
      dont: {
        show: () => <Alert title="Omar missed his train" description="That’s why your interview is at 3 PM now." />,
        reason: 'People who only read the title come at the wrong time.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Family plan', 'There is room for 2 more people.', 'Invite someone'),
        reason: 'It says what people can still do.',
      },
      dont: {
        show: showPanel('Family plan', 'You can’t have more than 6 people.', 'Invite someone'),
        reason: 'It says no before anyone asked.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Alert
            variant="danger"
            title="We locked your account"
            description="Someone tried to sign in from a new place. Your files are safe."
          />
        ),
        reason: 'It stays calm, and says what people worry about most.',
      },
      dont: {
        show: () => (
          <Alert
            variant="danger"
            title="Knock, knock. Who’s there?"
            description="Someone tried to sign in from a new place. It wasn’t us."
          />
        ),
        reason: 'A joke, while people are afraid for their files. Keep the light tone for good news.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Bike repair', 'Choose a day. We pick up your bike at home.', 'Choose a day'),
        reason: 'It’s an everyday step, so it needs no excuse.',
      },
      dont: {
        show: showPanel('Bike repair', 'Please choose a day. Sorry for the extra step.', 'Choose a day'),
        reason: 'Nothing went wrong. Keep “please” and “sorry” for when it did.',
      },
    },
  ],
  'Word choice': [
    {
      do: {
        show: () => <Toggle defaultChecked>Tell me about new comments</Toggle>,
        reason: 'People would say it like this themselves.',
      },
      dont: {
        show: () => <Toggle defaultChecked>Enable comment notifications</Toggle>,
        reason: 'These are words from the code.',
      },
    },
    {
      isFull: true,
      do: {
        show: showCalendars('New calendar', 'Calendar added'),
        reason: 'It’s a calendar everywhere, so people know that it’s the same thing.',
      },
      dont: {
        show: showCalendars('New schedule', 'Planner added'),
        reason: 'Three names for one thing. People look for a difference.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Question 9 of 10', 'You’re almost there. It’s only one more.'),
        reason: 'We talk like this, so it reads easily.',
      },
      dont: {
        show: showPanel('Question 9 of 10', 'You’ll’ve finished soon. There’d be only one more.'),
        reason: 'Rare short forms are hard to read, most of all in a second language.',
      },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'Arrives at about 4 PM', below: 'Your sofa' }),
        reason: 'Everyone understands it, the first time too.',
      },
      dont: {
        show: showRows({ name: 'ETA approx. 4 PM', below: 'Your sofa' }),
        reason: 'People who don’t know “ETA” have to look it up.',
      },
    },
  ],
  Grammar: [
    {
      isFull: true,
      do: {
        show: showRows({ name: 'Omar invited you', below: 'Spring sale' }),
        reason: 'People know who it was, and who can tell them more.',
      },
      dont: {
        show: showRows({ name: 'You have been invited', below: 'Spring sale' }),
        reason: 'By whom? The best part is missing.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Next invoice', 'We send it on Friday.'),
        reason: 'Short words about now are enough. “Friday” says when.',
      },
      dont: {
        show: showPanel('Next invoice', 'We will be sending it on Friday.'),
        reason: 'Two more words, and people know nothing more.',
      },
    },
    {
      do: {
        show: showQuestion('When can you meet?', 'Mornings', 'Afternoons', 'Evenings'),
        reason: 'The question is whole, so the answers can be short.',
      },
      dont: {
        show: showQuestion('I can meet you', 'in the morning', 'in the afternoon', 'in the evening'),
        reason: 'It’s half a sentence. In other languages the halves may not fit together.',
      },
    },
  ],
  Capitalization: [
    {
      isFull: true,
      do: {
        show: showPanel('Apps and devices you use', 'Phone, laptop and two browsers'),
        reason: 'One capital letter, and the title reads like a sentence.',
      },
      dont: {
        show: showPanel('Apps And Devices You Use', 'Phone, laptop and two browsers'),
        reason: 'Every word calls for attention, and all look like names.',
      },
    },
  ],
  Punctuation: [
    {
      isFull: true,
      do: {
        show: showContact('Contact added', 'Ada can see your calendar. You can change that later.'),
        reason: 'One short line has no period. Two sentences have one each.',
      },
      dont: {
        show: showContact('Contact added.', 'Ada can see your calendar. You can change that later'),
        reason: 'The title doesn’t need its period, and the text misses one.',
      },
    },
    {
      do: {
        show: showUpload('Add a file'),
        reason: 'The three dots say that something is still going on.',
      },
      dont: {
        show: showUpload('Add a file…'),
        reason: 'This button only waits for people. Now the dots mean nothing.',
      },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'Returns, refunds and repairs' }, { name: 'Delivery' }),
        reason: 'It reads the way people say it.',
      },
      dont: {
        show: showRows({ name: 'Returns & refunds/repairs' }, { name: 'Delivery' }),
        reason: 'Is the slash an “and” or an “or”? Signs make people guess.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Your website is live', 'Everyone with the address can see it.', 'Open website'),
        reason: 'The words are good news enough.',
      },
      dont: {
        show: showPanel('🎉🚀✨ Your website is live', 'Everyone with the address can see it.', 'Open website'),
        reason: 'Read aloud, the news comes after the names of three pictures.',
      },
    },
  ],
  Numbers: [
    {
      do: { show: showTag('8 open tasks'), reason: 'The eye finds a digit at once.' },
      dont: { show: showTag('Eight open tasks'), reason: 'People have to read a word to get a number.' },
    },
    {
      do: { show: showTag('48,200 downloads'), reason: 'The sign between the thousands makes a large number easy.' },
      dont: { show: showTag('48.2K downloads'), reason: 'Not everyone knows what “K” stands for.' },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'Backpack', end: '$48.00' }, { name: 'Notebook', end: '$6.50' }, { name: 'Pen', end: '$0.90' }),
        reason: 'All prices look the same way, as on a receipt.',
      },
      dont: {
        show: showRows({ name: 'Backpack', end: '$48' }, { name: 'Notebook', end: '$6.5' }, { name: 'Pen', end: '90 cents' }),
        reason: 'Three ways to write a price. It takes work to compare them.',
      },
    },
  ],
  'Dates and times': [
    {
      isFull: true,
      do: { show: showRows({ name: 'August 21', below: 'Summer party' }), reason: 'The number alone is enough.' },
      dont: {
        show: showRows({ name: 'August 21st', below: 'Summer party' }),
        reason: 'The two letters say nothing new, and don’t work in other languages.',
      },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'October 4 to 7, 2027', below: 'Book fair' }),
        reason: 'The month and the year are there once.',
      },
      dont: {
        show: showRows({ name: 'October 4, 2027 to October 7, 2027', below: 'Book fair' }),
        reason: 'People have to look for the part that is different.',
      },
    },
    {
      isFull: true,
      do: { show: showRows({ name: 'Doors open at 8 PM', below: 'Concert' }), reason: 'On the hour, one number says it.' },
      dont: {
        show: showRows({ name: 'Doors open at 8:00:00 PM', below: 'Concert' }),
        reason: 'Nobody comes to a concert to the second.',
      },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'Bus 12', end: '9:00 AM' }, { name: 'Bus 40', end: '9:25 AM' }, { name: 'Bus 7', end: '9:50 AM' }),
        reason: 'In a list, the zeros stay, so the times line up.',
      },
      dont: {
        show: showRows({ name: 'Bus 12', end: '9 AM' }, { name: 'Bus 40', end: '9:25 AM' }, { name: 'Bus 7', end: '9:50 AM' }),
        reason: 'The first time looks like another kind of thing.',
      },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'Today at 4 PM, Berlin time', below: 'Call with Mei and Ada' }),
        reason: 'Ada is in Toronto, and she knows when to join too.',
      },
      dont: {
        show: showRows({ name: 'Today at 4 PM', below: 'Call with Mei and Ada' }),
        reason: 'Whose 4 PM? One of them calls at the wrong time.',
      },
    },
  ],
  Buttons: [
    {
      isFull: true,
      do: {
        show: showPanel('Large meeting room', 'Tuesday from 2 PM to 3 PM', 'Book room'),
        reason: 'A verb and a thing. People know what they get.',
      },
      dont: {
        show: showPanel('Large meeting room', 'Tuesday from 2 PM to 3 PM', 'Submit'),
        reason: 'Submit what? It sounds like paperwork.',
      },
    },
    {
      do: { show: showButtons('Stay signed in', 'Sign out'), reason: 'Each button makes sense on its own.' },
      dont: { show: showButtons('Cancel', 'OK'), reason: 'Cancel what? People stop and read it twice.' },
    },
  ],
  Localization: [
    {
      do: {
        show: showLanguages(freeDelivery, <Tag size="large">Kostenlose Lieferung</Tag>),
        reason: 'The tag grows with its words.',
      },
      dont: {
        show: showLanguages(
          freeDelivery,
          <Tag size="large" maxWidth="var(--size-container-xxsmall)">
            Kostenlose Lieferung
          </Tag>,
        ),
        reason: 'It’s just wide enough for English, so the German words are cut off.',
      },
    },
    {
      do: {
        show: showLanguages(printInvoice, <Button kind="secondary">Rechnung drucken</Button>),
        reason: 'It was translated as a whole, so the words are in the right order.',
      },
      dont: {
        show: showLanguages(printInvoice, <Button kind="secondary">Drucken Rechnung</Button>),
        reason: '“Print” and “invoice” were translated one by one. In German, the verb goes last.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Templates', 'Start with a page that is almost finished.', 'Choose a template'),
        reason: 'It means the same in every language.',
      },
      dont: {
        show: showPanel('Templates', 'Hit the ground running.', 'Choose a template'),
        reason: 'Word for word, it’s about someone who falls down.',
      },
    },
  ],
  'Inclusive language': [
    {
      isFull: true,
      do: {
        show: showPanel('Team dinner', 'Everyone can bring a guest.'),
        reason: 'It fits everyone who reads it.',
      },
      dont: {
        show: showPanel('Team dinner', 'Everyone can bring his wife.'),
        reason: 'It guesses who people are, and leaves many of them out.',
      },
    },
    {
      isFull: true,
      do: {
        show: showRows({ name: 'For people who use a wheelchair', below: 'Row A' }),
        reason: 'It says what people use, and nothing about how they feel.',
      },
      dont: {
        show: showRows({ name: 'For people confined to a wheelchair', below: 'Row A' }),
        reason: 'A wheelchair takes people places. The words make it sound like a prison.',
      },
    },
  ],
  Accessibility: [
    {
      isFull: true,
      do: {
        show: showPanel('214 apartments', 'Open Filters to see fewer.'),
        reason: 'A name works on every screen, and for every ear.',
      },
      dont: {
        show: showPanel('214 apartments', 'Use the gray box on the left to see fewer.'),
        reason: 'On a phone it’s somewhere else, and not everyone can see it.',
      },
    },
    {
      isFull: true,
      do: {
        show: showPanel('Your team', 'Choose a name to see what they work on.'),
        reason: 'It’s true for a finger, a key, a mouse and a voice.',
      },
      dont: {
        show: showPanel('Your team', 'Click on a name to see what they work on.'),
        reason: 'Only a mouse clicks. Many people don’t use one.',
      },
    },
  ],
};
