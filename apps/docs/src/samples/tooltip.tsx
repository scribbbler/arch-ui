/* The live examples on the page of Tooltip, and the drawings of a tooltip in src/pairs. The pairs are
   also read outside the site, so nothing here can come from Docusaurus. */
import React, { useState } from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { KeepIcon } from '@superuikit/icons/KeepIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tooltip } from '../../../../packages/components/src/Tooltip';
import './popover.css';
import './tooltip.css';

export const IconTips = () => (
  <>
    <Tooltip content="Share this file">
      <Button kind="secondary" aria-label="Share" startEnhancer={<ShareIcon />} />
    </Tooltip>
    <Tooltip content="Delete this file">
      <Button kind="secondary" aria-label="Delete" startEnhancer={<DeleteIcon />} />
    </Tooltip>
  </>
);

/** Two buttons close together. The arrow shows which one the words are about. */
export const DeliveryTips = () => (
  <>
    <Tooltip showArrow position="bottom" content="To any day this month">
      <Button kind="secondary">Move delivery</Button>
    </Tooltip>
    <Tooltip showArrow position="bottom" content="Your address stays saved">
      <Button kind="secondary">Cancel delivery</Button>
    </Tooltip>
  </>
);

/** A tip that the app opens. It opens from a button here, or it would also show over the other tabs. */
export function NewCalendar(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Tooltip
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        hasCloseButton
        showArrow
        position="bottom"
        align="start"
        content="New: share your calendar here"
      >
        <Button kind="secondary">Calendar</Button>
      </Tooltip>
      <Button kind="tertiary" onClick={() => setIsOpen(true)}>
        Show the tip
      </Button>
    </>
  );
}

/** Buttons with only an icon, above a note. */
export function NoteToolbar(): React.ReactElement {
  const [isPinned, setIsPinned] = useState(false);
  return (
    <Stack gap="spacing-component-large">
      <Inline justify="space-between" wrap={false}>
        <Stack>
          <Label>Shopping list</Label>
          <Paragraph color="color-text-subtle">{isPinned ? 'Stays on top' : 'Changed today'}</Paragraph>
        </Stack>
        <Inline gap="spacing-component-xsmall" wrap={false}>
          <Tooltip content={isPinned ? 'Let it move down again' : 'Keep this note on top'}>
            <Button
              kind="tertiary"
              aria-label="Pin"
              aria-pressed={isPinned}
              startEnhancer={<KeepIcon />}
              onClick={() => setIsPinned(!isPinned)}
            />
          </Tooltip>
          <Tooltip content="Save as a text file">
            <Button kind="tertiary" aria-label="Download" startEnhancer={<DownloadIcon />} />
          </Tooltip>
        </Inline>
      </Inline>
      <Paragraph>Bread, apples, coffee and a new lamp for the hall.</Paragraph>
    </Stack>
  );
}

/* ─── Drawings for the do and don't pairs ────────────────────────────────────── */

/** A tooltip that stays where it is drawn, under the thing it belongs to. */
export const TooltipDrawing = ({
  trigger,
  children,
  closeIcon,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  /** The icon of the button that closes it. Without it, there is no such button. */
  closeIcon?: React.ReactElement;
}) => (
  <div className="docs-point">
    {trigger}
    <div
      className={`superui-tooltip superui-tooltip--visible superui-tooltip--bottom docs-guidance__in-place${closeIcon ? ' superui-tooltip--closable' : ''}`}
    >
      <span className="superui-tooltip__arrow" />
      {closeIcon ? (
        <>
          <div className="superui-tooltip__text">{children}</div>
          <Button className="superui-tooltip__close" kind="tertiary" size="xxsmall" shape="circle" aria-label="Close" startEnhancer={closeIcon} />
        </>
      ) : (
        children
      )}
    </div>
  </div>
);
