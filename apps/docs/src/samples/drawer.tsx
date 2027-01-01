/* The live examples on the page of Drawer. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Drawer } from '../../../../packages/components/src/Drawer';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { OverlayCloseButton } from '../../../../packages/components/src/OverlayCloseButton';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { OpenSample } from '../components/Samples';

type Opener = { size?: 'small'; label?: string };

const DAYS = ['Monday', 'Tuesday', 'Friday'];

function Days({ chosen, onChange }: { chosen: string[]; onChange: (days: string[]) => void }): React.ReactElement {
  return (
    <Stack gap="spacing-component-medium">
      {DAYS.map((day) => (
        <Checkbox
          key={day}
          checked={chosen.includes(day)}
          onChange={() => onChange(chosen.includes(day) ? chosen.filter((item) => item !== day) : [...chosen, day])}
        >
          {day}
        </Checkbox>
      ))}
    </Stack>
  );
}

/** Filters that people finish first. */
export function FilterEvents({ size, label = 'Filter events' }: Opener): React.ReactElement {
  const [saved, setSaved] = useState(DAYS);
  const [days, setDays] = useState(DAYS);
  return (
    <OpenSample label={label} size={size}>
      {(isOpen, hide) => {
        const close = () => {
          hide();
          setDays(saved);
        };
        const showEvents = () => {
          hide();
          setSaved(days);
        };
        return (
          <Drawer
            isOpen={isOpen}
            onClose={close}
            title="Filter events"
            footer={
              <>
                <OverlayCloseButton />
                <Button onClick={showEvents}>Show {days.length * 4} events</Button>
              </>
            }
          >
            <Days chosen={days} onChange={setDays} />
          </Drawer>
        );
      }}
    </OpenSample>
  );
}

/** Details that people read while they use the page. */
export const NextToPage = ({ size, label = 'Open next to the page' }: Opener) => (
  <OpenSample label={label} size={size}>
    {(isOpen, close) => (
      <Drawer isOpen={isOpen} onClose={close} isBlocking={false} title="Team meeting">
        Friday at ten, in the large room.
      </Drawer>
    )}
  </OpenSample>
);

const INVOICES = [
  { name: 'Invoice 104', client: 'Reed Books', amount: '€120', due: 'Friday' },
  { name: 'Invoice 105', client: 'Haddad Bikes', amount: '€45', due: 'Monday' },
  { name: 'Invoice 106', client: 'Tanaka Design', amount: '€310', due: 'Next week' },
];

/** The list stays free, so people go from one invoice to the next. */
export function Invoices(): React.ReactElement {
  const [index, setIndex] = useState<number | null>(null);
  const [paid, setPaid] = useState<string[]>([]);
  const invoice = INVOICES[index ?? 0];
  const isPaid = paid.includes(invoice.name);
  return (
    <>
      <List>
        {INVOICES.map(({ name, client }, each) => (
          <ListItem key={name} onClick={() => setIndex(each)}>
            <ListItemLabel description={paid.includes(name) ? `${client}, paid` : client}>{name}</ListItemLabel>
          </ListItem>
        ))}
      </List>
      <Drawer
        isOpen={index !== null}
        onClose={() => setIndex(null)}
        isBlocking={false}
        title={invoice.name}
        footer={
          <Button disabled={isPaid} onClick={() => setPaid([...paid, invoice.name])}>
            {isPaid ? 'Paid' : 'Mark as paid'}
          </Button>
        }
      >
        <Stack gap="spacing-component-small">
          <Paragraph>{invoice.client}</Paragraph>
          <Paragraph>{invoice.amount}</Paragraph>
          <Paragraph color="color-text-subtle">Due: {invoice.due}</Paragraph>
        </Stack>
      </Drawer>
    </>
  );
}

const EVENTS = [
  { name: 'Planning', day: 'Monday' },
  { name: 'Team lunch', day: 'Tuesday' },
  { name: 'Bike check', day: 'Tuesday' },
  { name: 'Office tour', day: 'Friday' },
];

/** The button says how many events people get, and the list shows them. */
export function EventsWithFilter(): React.ReactElement {
  const [days, setDays] = useState(DAYS);
  const [draft, setDraft] = useState(DAYS);
  const count = (chosen: string[]) => EVENTS.filter(({ day }) => chosen.includes(day)).length;
  const words = (number: number) => (number === 1 ? '1 event' : `${number} events`);
  return (
    <Stack gap="spacing-component-large">
      <Inline justify="space-between">
        <Paragraph>{words(count(days))}</Paragraph>
        <OpenSample label="Filter">
          {(isOpen, hide) => {
            const close = () => {
              hide();
              setDraft(days);
            };
            const showEvents = () => {
              hide();
              setDays(draft);
            };
            return (
              <Drawer isOpen={isOpen} onClose={close} title="Filter events" footer={<Button onClick={showEvents}>Show {words(count(draft))}</Button>}>
                <Days chosen={draft} onChange={setDraft} />
              </Drawer>
            );
          }}
        </OpenSample>
      </Inline>
      <List>
        {EVENTS.filter(({ day }) => days.includes(day)).map(({ name, day }) => (
          <ListItem key={name}>
            <ListItemLabel description={day}>{name}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
