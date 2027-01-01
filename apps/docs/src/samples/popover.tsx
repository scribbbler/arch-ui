/* The live examples on the page of Popover, and the drawings of a panel in src/pairs. The pairs are
   also read outside the site, so nothing here can come from Docusaurus. */
import React, { useState } from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Popover } from '../../../../packages/components/src/Popover';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import './popover.css';

/** What is in a panel, with a button to leave it. */
export const Panel = ({ children, onDone }: { children: React.ReactNode; onDone?: () => void }) => (
  <div className="superui-popover__padding">
    <Stack gap="spacing-component-medium">
      {children}
      <Inline>
        <Button size="small" onClick={onDone}>
          Done
        </Button>
      </Inline>
    </Stack>
  </div>
);

export function FilterMessages({ size, label = 'Filter messages' }: { size?: 'small'; label?: string }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [isUnread, setIsUnread] = useState(true);
  return (
    <Popover
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      content={
        <Panel onDone={() => setIsOpen(false)}>
          <Checkbox checked={isUnread} onChange={() => setIsUnread(!isUnread)}>
            Only unread
          </Checkbox>
        </Panel>
      }
    >
      <Button kind="secondary" size={size} onClick={() => setIsOpen(!isOpen)}>
        {label}
      </Button>
    </Popover>
  );
}

const DAYS = ['Monday', 'Tuesday', 'Friday'];

/** The panel stays open while people use the page. */
export function MeetingDays({ size, hasText = false }: { size?: 'small'; hasText?: boolean }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [days, setDays] = useState(DAYS);
  return (
    <>
      <Popover
        isBlocking={false}
        closeOnOutsideClick={false}
        align="start"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        content={
          <Panel onDone={() => setIsOpen(false)}>
            {DAYS.map((day) => (
              <Checkbox
                key={day}
                checked={days.includes(day)}
                onChange={() => setDays(DAYS.filter((each) => days.includes(each) !== (each === day)))}
              >
                {day}
              </Checkbox>
            ))}
          </Panel>
        }
      >
        <Button kind="secondary" size={size} onClick={() => setIsOpen(!isOpen)}>
          Days
        </Button>
      </Popover>
      {hasText && <span>Meetings on: {days.join(', ') || 'no days'}</span>}
    </>
  );
}

/** Who this is, for people who point at the name. */
export const PersonCard = () => (
  <div className="superui-popover__padding">
    <Inline gap="spacing-component-medium" wrap={false}>
      <Avatar name="Mei Tanaka" size="small" />
      <Stack>
        <Label>Mei Tanaka</Label>
        <Paragraph size="small">Designer, in the Lisbon office</Paragraph>
      </Stack>
    </Inline>
  </div>
);

export function PersonPreview({ size }: { size?: 'small' }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover
      triggerType="hover"
      aria-label="About Mei Tanaka"
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      content={<PersonCard />}
    >
      <Button kind="secondary" size={size}>
        Mei Tanaka
      </Button>
    </Popover>
  );
}

const TIMES = ['In one hour', 'Tomorrow'];

/** Two choices, and the page shows the one that people made. */
export function RemindMe(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState('');
  return (
    <Stack gap="spacing-component-large">
      <Stack gap="spacing-component-xsmall">
        <Label>Pay the invoice from Reed Books</Label>
        <Paragraph color="color-text-subtle">{time ? `We remind you ${time.toLowerCase()}.` : 'Due on Friday'}</Paragraph>
      </Stack>
      <Inline>
        <Popover
          align="start"
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          content={
            <Panel onDone={() => setIsOpen(false)}>
              <RadioGroup legend="When?" name="popover-remind" value={time} onChange={setTime}>
                {TIMES.map((each) => (
                  <Radio key={each} value={each}>
                    {each}
                  </Radio>
                ))}
              </RadioGroup>
            </Panel>
          }
        >
          <Button kind="secondary" onClick={() => setIsOpen(!isOpen)}>
            Remind me
          </Button>
        </Popover>
      </Inline>
    </Stack>
  );
}

/* ─── Drawings for the do and don't pairs ────────────────────────────────────── */

/** A panel that stays where it is drawn, under the thing it belongs to. */
export const PopoverDrawing = ({ trigger, children }: { trigger?: React.ReactNode; children: React.ReactNode }) => (
  <div className="docs-point">
    {trigger}
    <div className={`superui-popover superui-popover--visible docs-guidance__in-place${trigger ? ' superui-popover--arrow-bottom' : ''}`}>
      {trigger && <div className="superui-popover__arrow" />}
      {children}
    </div>
  </div>
);
