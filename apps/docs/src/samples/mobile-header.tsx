/* The live examples on the page of Mobile header, and the drawings in src/pairs. The pairs are also read
   outside the site, so nothing here can come from Docusaurus. */
import React, { useState } from 'react';
import { MoreVertIcon } from '@superuikit/icons/MoreVertIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { MobileHeader, type MobileHeaderProps } from '../../../../packages/components/src/MobileHeader';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import { nothing } from '../components/Anatomy/types';
import ExamplePicture from '../components/ExamplePicture';
import './mobile-header.css';

/** A part of a phone screen. */
export const Phone = ({ children, isLow = false }: { children: React.ReactNode; isLow?: boolean }) => (
  <div className={`docs-phone${isLow ? ' docs-phone--low' : ''}`}>{children}</div>
);

/** A header is the top of a page. Here it is a picture, as this page has a top of its own. */
const PhonePicture = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Phone isLow>
    <ExamplePicture label={label}>{children}</ExamplePicture>
  </Phone>
);

const actions = [
  { label: 'Share', icon: <ShareIcon />, onClick: nothing },
  { label: 'More', icon: <MoreVertIcon />, onClick: nothing },
];

const lines = ['Website', 'Logo', 'Yearly report', 'Interviews', 'Packaging', 'Survey', 'Trade fair', 'Office move'];

export const SmallTitle = ({ title = 'Summer photos' }: { title?: string }) => (
  <PhonePicture label="A small title between a back button and two actions.">
    <MobileHeader level={2} title={title} onBack={nothing} actions={actions} />
  </PhonePicture>
);

/** People can scroll it, and see the title shrink. */
export const LargeTitle = () => (
  <div className="docs-phone docs-scroll-example" tabIndex={0} role="group" aria-label="Example you can scroll">
    <ExamplePicture label="A large title under the buttons, with a list below it.">
      <MobileHeader level={3} title="Your projects" titleSize="large" onBack={nothing} actions={actions} />
      {lines.map((name) => (
        <div key={name} className="docs-phone__page">
          {name}
        </div>
      ))}
    </ExamplePicture>
  </div>
);

export const OverMap = () => (
  <PhonePicture label="A title and buttons that float over a map.">
    <PictureMap />
    <MobileHeader level={3} title="Shops" isFloating onBack={nothing} actions={actions} />
  </PhonePicture>
);

export const WithWord = () => (
  <PhonePicture label="A title with the word Save at the end.">
    <MobileHeader level={4} title="Edit product" onBack={nothing} backLabel="Cancel" actions={[{ label: 'Save', onClick: nothing }]} />
  </PhonePicture>
);

const ALBUMS: Record<string, string> = { 'Summer photos': '24 photos', 'Office party': '8 photos', 'New lamp': '3 photos' };

/** A first page without a way back, and an album with one. */
export function Albums(): React.ReactElement {
  const [album, setAlbum] = useState<string>();
  const [isSaved, setIsSaved] = useState(false);
  const goBack = () => {
    setAlbum(undefined);
    setIsSaved(false);
  };
  return (
    <Phone>
      <MobileHeader
        level={4}
        role="group"
        aria-label="Top of the app"
        title={album ?? 'Your albums'}
        onBack={album ? goBack : undefined}
        actions={album ? [{ label: isSaved ? 'Saved' : 'Save', onClick: () => setIsSaved(!isSaved) }] : []}
      />
      {album ? (
        <div className="docs-phone__page">
          <Stack gap="spacing-component-large">
            <Paragraph>{ALBUMS[album]}</Paragraph>
            <Button kind="secondary" onClick={goBack}>
              Close album
            </Button>
          </Stack>
        </div>
      ) : (
        <List>
          {Object.entries(ALBUMS).map(([name, count]) => (
            <ListItem key={name} onClick={() => setAlbum(name)}>
              <ListItemLabel description={count}>{name}</ListItemLabel>
            </ListItem>
          ))}
        </List>
      )}
    </Phone>
  );
}

/* ─── Drawings for the do and don't pairs ────────────────────────────────────── */

/** The top of a page on a phone. */
export const HeaderDrawing = ({ children, ...header }: MobileHeaderProps) => (
  <Phone isLow>
    <MobileHeader level={4} {...header} />
    <div className="docs-phone__page">{children}</div>
  </Phone>
);

/** A header on a dark photo of hills. */
export const PhotoDrawing = (header: MobileHeaderProps) => (
  <Phone>
    <svg className="docs-phone__photo" viewBox="0 0 320 240" preserveAspectRatio="none" aria-hidden="true">
      <path className="docs-phone__hill" d="M0 150 L90 60 L170 140 L240 80 L320 160 V240 H0 Z" />
      <path className="docs-phone__hill--near" d="M0 200 L120 130 L210 200 L320 150 V240 H0 Z" />
    </svg>
    <MobileHeader level={4} {...header} />
  </Phone>
);
