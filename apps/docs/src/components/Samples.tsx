import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Box } from '../../../../packages/components/src/Box';
import { Button, type ButtonProps } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import './Samples.css';

/** A live example on a plain bordered surface. */
export function Sample({
  children,
  isRow = false,
  isNarrow = false,
  isPhone = false,
}: {
  children: React.ReactNode;
  /** Puts things next to each other. */
  isRow?: boolean;
  /** Keeps things as narrow as a form. */
  isNarrow?: boolean;
  /** Keeps things as narrow as a phone, in the middle. */
  isPhone?: boolean;
}): React.ReactElement {
  const classes = ['docs-sample', isRow && 'docs-sample--row', isNarrow && 'docs-sample--narrow', isPhone && 'docs-sample--phone'];
  return <div className={classes.filter(Boolean).join(' ')}>{children}</div>;
}

/** Live examples beside each other, each with a name above it, such as the states of a component. */
export function NamedSamples({
  items,
  columns = 4,
}: {
  items: { name: string; sample: React.ReactNode }[];
  /** How many go beside each other on a wide screen. */
  columns?: number;
}): React.ReactElement {
  return (
    <Box isContainer className="docs-sample">
      <Grid
        columns={{ base: columns > 3 ? 2 : 1, medium: columns }}
        gap={{ base: 'spacing-component-xlarge', large: 'spacing-layout-content-gap' }}
      >
        {items.map(({ name, sample }) => (
          <div key={name} className="docs-named-sample">
            <div className="docs-named-sample__name">{name}</div>
            {sample}
          </div>
        ))}
      </Grid>
    </Box>
  );
}

/** A button that opens something over the page, such as a dialog, a sheet or a tour. */
export function OpenSample({
  label,
  kind = 'secondary',
  size,
  children,
}: {
  label: string;
  kind?: ButtonProps['kind'];
  /** Small in a table of types. */
  size?: ButtonProps['size'];
  /** `(isOpen, close) => <Dialog isOpen={isOpen} onClose={close}>…</Dialog>` */
  children: (isOpen: boolean, close: () => void) => React.ReactNode;
}): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button kind={kind} size={size} onClick={() => setIsOpen(true)}>
        {label}
      </Button>
      {children(isOpen, () => setIsOpen(false))}
    </>
  );
}

/** Things on a photo. The photo says nothing, so nobody hears about it. */
export function PhotoSample({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="docs-sample docs-sample--row docs-sample--photo">
      <img src={useBaseUrl('/img/components/landscape.svg')} alt="" />
      {children}
    </div>
  );
}

/** Colors from our tokens, each with a name in plain words. */
export function Swatches({ colors }: { colors: { name: string; token: string }[] }): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 2, medium: 4 }} gap="spacing-component-large">
        {colors.map(({ name, token }) => (
          <Stack key={token} gap="spacing-component-small">
            <Box className="docs-swatch" background={token} border="color-border-control" radius="radius-component-medium" />
            <Label size="small">{name}</Label>
          </Stack>
        ))}
      </Grid>
    </Box>
  );
}

/** Boxes that show corners. */
export function Boxes({
  items,
}: {
  items: { name: string; radius?: string }[];
}): React.ReactElement {
  return (
    <Box isContainer>
      <Grid
        columns={{ base: 2, medium: 4 }}
        gap={{ base: 'spacing-component-medium', medium: 'spacing-component-xlarge' }}
      >
        {items.map(({ name, radius = 'radius-component-medium' }) => (
          <Box
            key={name}
            padding={{ base: 'spacing-component-medium', medium: 'spacing-component-xlarge' }}
            background="color-surface-raised"
            border="color-border-control"
            radius={radius}
          >
            <Label size="small">{name}</Label>
          </Box>
        ))}
      </Grid>
    </Box>
  );
}
