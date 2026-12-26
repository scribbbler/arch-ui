import React from 'react';
import { Box } from '../../../../../packages/components/src/Box';

/**
 * What stands at the end of a row in a list. ListItem itself leaves no space there.
 * Box needs `padding` next to `paddingX`: a minifier joins the two sides, and then loses both.
 */
export const RowEnd = ({ children }: { children: React.ReactNode }) => (
  <Box padding="spacing-0" paddingX="spacing-component-lg">
    {children}
  </Box>
);
