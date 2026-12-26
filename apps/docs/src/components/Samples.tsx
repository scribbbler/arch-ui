import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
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
        gap={{ base: 'spacing-component-md', medium: 'spacing-component-xl' }}
      >
        {items.map(({ name, radius = 'radius-component-md' }) => (
          <Box
            key={name}
            padding={{ base: 'spacing-component-md', medium: 'spacing-component-xl' }}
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
