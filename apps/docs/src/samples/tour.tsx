/* The live examples on the page of Tour, and the drawings of a tour in src/pairs. The pairs are also
   read outside the site, so nothing here can come from Docusaurus. */
import React, { useState } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tour } from '../../../../packages/components/src/Tour';
import './popover.css';
import './tour.css';

export function WelcomeTour(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Show me around</Button>
      <Button kind="secondary" id="demo-find">
        Find a file
      </Button>
      <Button kind="secondary" id="demo-meetings">
        Your meetings
      </Button>
      <Tour
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        steps={[
          { title: 'Welcome to your workspace', content: 'A quick look around. You can leave at any time.' },
          { title: 'Find a file', content: 'Search by name, person or date.', target: '#demo-find' },
          { title: 'Your meetings', content: 'Move or cancel a meeting here, up to an hour before.', target: '#demo-meetings' },
        ]}
      />
    </>
  );
}

export function PhotoTip(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button kind="secondary" id="demo-photo" onClick={() => setIsOpen(true)}>
        Show the tip
      </Button>
      <Tour
        isOpen={isOpen}
        showDontShowAgain
        onClose={() => setIsOpen(false)}
        steps={[{ title: 'New: photo notes', content: 'Add a note to remember where you took a photo.', target: '#demo-photo' }]}
      />
    </>
  );
}

export function BlockingTour(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button kind="secondary" onClick={() => setIsOpen(true)}>
        Set up your account
      </Button>
      <Button kind="secondary" id="demo-language">
        Choose a language
      </Button>
      <Tour
        isOpen={isOpen}
        isBlocking
        onClose={() => setIsOpen(false)}
        steps={[{ title: 'Choose your language first', content: 'The next steps use it.', target: '#demo-language' }]}
      />
    </>
  );
}

/** The tour starts once, and people can start it again. The page says how it ended. */
export function HelpPage(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [ending, setEnding] = useState('');
  return (
    <Stack gap="spacing-component-large">
      <Stack gap="spacing-component-xsmall">
        <Label>Help</Label>
        <Paragraph color="color-text-subtle">{ending || 'New here? Take the tour. It has two steps.'}</Paragraph>
      </Stack>
      <Inline gap="spacing-component-small">
        <Button kind="secondary" id="demo-new-note">
          New note
        </Button>
        <Button kind="secondary" id="demo-shared">
          Shared with you
        </Button>
      </Inline>
      <Inline>
        <Button onClick={() => setIsOpen(true)}>{ending ? 'Start again' : 'Start tour'}</Button>
      </Inline>
      <Tour
        isOpen={isOpen}
        onClose={({ reason }) => {
          setIsOpen(false);
          setEnding(reason === 'done' ? 'You have seen it all.' : 'You left early. That’s fine.');
        }}
        steps={[
          { title: 'New note', content: 'Write something down, and share it later if you like.', target: '#demo-new-note' },
          { title: 'Shared with you', content: 'Find the notes that other people sent you.', target: '#demo-shared' },
        ]}
      />
    </Stack>
  );
}

/* ─── Drawings for the do and don't pairs ────────────────────────────────────── */

/** The panel of a tour that stays where it is drawn. */
export const TourDrawing = ({
  title,
  children,
  count,
  hasBack = false,
  main,
}: {
  title: string;
  children: React.ReactNode;
  count?: string;
  hasBack?: boolean;
  /** The words on the main button. */
  main: string;
}) => (
  <div className="superui-tour superui-tour--visible docs-guidance__in-place">
    <div className="superui-tour__header">
      <div className="superui-tour__title">
        <Label size="large">{title}</Label>
      </div>
      <Button className="superui-tour__close" kind="tertiary" size="small" shape="square" aria-label="Close" startEnhancer={<CloseIcon />} />
    </div>
    <div className="superui-tour__content">{children}</div>
    <div className="superui-tour__footer">
      {count && <span className="superui-tour__count">{count}</span>}
      {hasBack && (
        <Button kind="secondary" size="small">
          Back
        </Button>
      )}
      <Button size="small">{main}</Button>
    </div>
  </div>
);

/** The thing that a step is about, with the ring around it. */
export const Target = ({ children }: { children: React.ReactNode }) => (
  <div className="docs-tour-target">
    {children}
    <div className="superui-tour__highlight" />
  </div>
);
