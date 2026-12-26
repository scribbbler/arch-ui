import React from 'react';
import { Box } from '../../../../../packages/components/src/Box';
import { Display } from '../../../../../packages/components/src/Display';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';

/** One part of the homepage: as wide as the window, with its content in the middle. */
export default function HomeSection({
  id,
  title,
  text,
  isGray = false,
  isFirst = false,
  children,
}: {
  id: string;
  title?: string;
  text?: React.ReactNode;
  isGray?: boolean;
  /** Starts closer to the top menu. */
  isFirst?: boolean;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Box
      as="section"
      aria-labelledby={id}
      background={isGray ? 'color-background-subtle' : 'color-background-default'}
      paddingX={{ base: 'spacing-layout-page-gutter', large: 'spacing-layout-edge' }}
      paddingY={isFirst ? { base: 'spacing-40', large: 'spacing-56' } : { base: 'spacing-56', large: 'spacing-96' }}
    >
      <Stack align="center">
        <Box width="full" maxWidth="size-container-page">
          <Stack gap={{ base: 'spacing-32', large: 'spacing-56' }}>
            {title && (
              <Box maxWidth="size-container-xlarge">
                <Stack gap="spacing-component-lg">
                  <Display as="h2" id={id} size="medium" className="docs-home__heading">
                    {title}
                  </Display>
                  {text && <Paragraph size="large">{text}</Paragraph>}
                </Stack>
              </Box>
            )}
            {children}
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
