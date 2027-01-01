/* The live examples on the page of Accordion. */
import React, { useState } from 'react';
import { Accordion, type AccordionItem } from '../../../../packages/components/src/Accordion';
import { Button } from '../../../../packages/components/src/Button';
import { Stack } from '../../../../packages/components/src/Stack';

export const TYPES: AccordionItem[] = [
  { title: 'Delivery', content: 'In two or three days.' },
  { title: 'Returns', content: 'Within 30 days.' },
];

const CARE: AccordionItem[] = [
  { title: 'Can I leave it outside?', content: 'Yes, all year. Rain and sun do no harm.' },
  { title: 'How do I clean it?', content: 'With a soft cloth and warm water.' },
  { title: 'What if it breaks?', content: 'Send it back. We repair it for free for two years.' },
];

export const Care = () => <Accordion defaultExpanded={[0]} headingLevel={2} items={CARE} />;

const DELIVERY: AccordionItem[] = [
  { title: 'When will my order arrive?', content: 'In two or three days.' },
  { title: 'Can I change the address?', content: 'Yes, until we send it.' },
  { title: 'How do I send something back?', content: 'Print the label, and bring the box to a post office.' },
];

export const Delivery = () => <Accordion variant="inset" density="compact" headingLevel={4} items={DELIVERY} />;

const ACCOUNT: AccordionItem[] = [
  { title: 'How do I change my password?', content: 'Go to Settings, then Security.' },
  { title: 'Can two people share an account?', content: 'No. Invite them instead, it is free.' },
  { title: 'How do I close my account?', content: 'Go to Settings, then Account. You have 30 days to come back.' },
];

/** Several sections can be open, and a button opens or closes them all. */
export function OpenAll(): React.ReactElement {
  const [open, setOpen] = useState<string[]>([]);
  const isAll = open.length === ACCOUNT.length;
  return (
    <Stack gap="spacing-component-small">
      <div>
        <Button kind="tertiary" size="small" onClick={() => setOpen(isAll ? [] : ACCOUNT.map((_, index) => String(index)))}>
          {isAll ? 'Close all' : 'Open all'}
        </Button>
      </div>
      <Accordion allowMultiple arrowPlacement="start" headingLevel={4} items={ACCOUNT} expanded={open} onChange={setOpen} />
    </Stack>
  );
}

const makeSection = (title: string) => [{ title, content: 'Yes, until the day before.' }];

export const TitleStates = [
  { name: 'Closed', sample: <Accordion headingLevel={4} items={makeSection('Can I cancel?')} /> },
  { name: 'Open', sample: <Accordion headingLevel={4} items={makeSection('Can I join later?')} defaultExpanded={[0]} /> },
  { name: 'Disabled', sample: <Accordion headingLevel={4} items={makeSection('Can I swap?')} disabled /> },
];

const SETTINGS: AccordionItem[] = [
  { title: 'Language', content: 'English. The dates and numbers follow it.' },
  { title: 'Notifications', content: 'Only for messages, from 8 AM to 6 PM.' },
  { title: 'Privacy', content: 'Nobody but your team can see your name.' },
];

export const Settings = () => <Accordion variant="inset" headingLevel={4} items={SETTINGS} />;
