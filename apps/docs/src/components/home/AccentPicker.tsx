import React, { useId } from 'react';
import { Box } from '../../../../../packages/components/src/Box';
import { Label } from '../../../../../packages/components/src/Label';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../../packages/components/src/Stack';

export const ACCENTS = ['black', 'blue', 'purple', 'magenta', 'teal', 'green'] as const;
export type HomeAccent = (typeof ACCENTS)[number];

const OPTIONS = ACCENTS.map((accent) => ({
  id: accent,
  label: accent[0].toUpperCase() + accent.slice(1),
  isLabelHidden: true,
  artwork: (
    <Box
      as="span"
      data-accent={accent}
      className="docs-home__swatch"
      background="color-accent-fill"
      radius="radius-component-full"
    />
  ),
}));

/** The six accent colors of Super UI. */
export default function AccentPicker({
  label,
  accent,
  onChange,
}: {
  label: string;
  accent: HomeAccent;
  onChange: (accent: HomeAccent) => void;
}): React.ReactElement {
  const id = useId();
  return (
    <Stack gap="spacing-component-sm">
      <Label as="p" size="small" id={id}>
        {label}
      </Label>
      <SegmentedControl
        aria-labelledby={id}
        options={OPTIONS}
        activeId={accent}
        onChange={(id) => onChange(id as HomeAccent)}
        size="compact"
        fullWidth
      />
    </Stack>
  );
}
