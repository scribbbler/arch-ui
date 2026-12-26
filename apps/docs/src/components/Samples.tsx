import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import './Samples.css';

/** A live example on a plain bordered surface. */
export function Sample({
  children,
  isRow = false,
  isNarrow = false,
}: {
  children: React.ReactNode;
  /** Puts things next to each other. */
  isRow?: boolean;
  /** Keeps things as narrow as a form. */
  isNarrow?: boolean;
}): React.ReactElement {
  const classes = ['docs-sample', isRow && 'docs-sample--row', isNarrow && 'docs-sample--narrow'];
  return <div className={classes.filter(Boolean).join(' ')}>{children}</div>;
}

/** Colors from our tokens, each with a name in plain words. */
export function Swatches({ colors }: { colors: { name: string; token: string }[] }): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 2, medium: 4 }} gap="spacing-component-lg">
        {colors.map(({ name, token }) => (
          <Stack key={token} gap="spacing-component-sm">
            <Box className="docs-swatch" background={token} border="color-border-control" radius="radius-component-md" />
            <Label size="small">{name}</Label>
          </Stack>
        ))}
      </Grid>
    </Box>
  );
}

/** Two blocks with the space of one token between them. */
export function Spaces({ steps }: { steps: { name: string; token: string }[] }): React.ReactElement {
  const block = <Box className="docs-block" background="color-background-inverse" radius="radius-component-sm" />;
  return (
    <Stack gap="spacing-component-md">
      {steps.map(({ name, token }) => (
        <Stack key={token} gap="spacing-component-lg" direction="row" align="center">
          <Stack gap={token} direction="row">
            {block}
            {block}
          </Stack>
          <Label size="small">{name}</Label>
        </Stack>
      ))}
    </Stack>
  );
}

/** Boxes that show corners or shadows. */
export function Boxes({
  items,
}: {
  items: { name: string; radius?: string; shadow?: string }[];
}): React.ReactElement {
  return (
    <Box isContainer>
      <Grid
        columns={{ base: 2, medium: 4 }}
        gap={{ base: 'spacing-component-md', medium: 'spacing-component-xl' }}
      >
        {items.map(({ name, radius = 'radius-component-md', shadow }) => (
          <Box
            key={name}
            padding={{ base: 'spacing-component-md', medium: 'spacing-component-xl' }}
            background="color-surface-raised"
            border={shadow ? undefined : 'color-border-control'}
            radius={radius}
            shadow={shadow}
          >
            <Label size="small">{name}</Label>
          </Box>
        ))}
      </Grid>
    </Box>
  );
}

/** Shapes that cross the same distance, each at its own speed. */
export function Speeds({
  speeds,
}: {
  speeds: { name: string; speed: 'fast' | 'normal' | 'slow' | 'slower' }[];
}): React.ReactElement {
  const [isMoved, setIsMoved] = useState(false);
  return (
    <Stack gap="spacing-component-lg">
      {speeds.map(({ name, speed }) => (
        <Stack key={speed} gap="spacing-component-sm">
          <Label size="small">{name}</Label>
          <div className={`docs-motion docs-motion--${speed}${isMoved ? ' docs-motion--moved' : ''}`}>
            <div className="docs-motion__dot" />
          </div>
        </Stack>
      ))}
      <div>
        <Button kind="secondary" onClick={() => setIsMoved(!isMoved)}>
          Move them
        </Button>
      </div>
    </Stack>
  );
}
