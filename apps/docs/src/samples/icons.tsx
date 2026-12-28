/* The live examples on the page of Icons. */
import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';

/** The one on top: two buttons with an icon and a word. */
export function FileAndEvents(): React.ReactElement {
  return (
    <Inline gap="spacing-component-large">
      <Button startEnhancer={<AddIcon size={20} />}>Add a file</Button>
      <Button kind="secondary" startEnhancer={<CalendarMonthIcon size={20} />}>
        See all events
      </Button>
    </Inline>
  );
}

/** Three icons in one style and one size, for the tables. The words beside them say which. */
export function IconRow({ filled = false, size }: { filled?: boolean; size?: 16 | 20 | 24 }): React.ReactElement {
  return (
    <Inline gap="spacing-component-medium" align="center">
      <HomeIcon filled={filled} size={size} />
      <FavoriteIcon filled={filled} size={size} />
      <NotificationsIcon filled={filled} size={size} />
    </Inline>
  );
}
