import React from 'react';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { MobileHeader } from '../../../../packages/components/src/MobileHeader';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <MobileHeader
        title="Invoice"
        onBack={nothing}
        actions={[{ label: 'Share', icon: <ShareIcon />, onClick: nothing }]}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The bar at the top of a phone screen.',
        find: '.superui-mobile-header',
      },
      {
        name: 'Back button',
        need: 'optional',
        use: 'Goes to the screen before.',
        find: '.superui-mobile-header__back',
        side: 'start',
      },
      {
        name: 'Title',
        need: 'optional',
        use: 'Names this screen.',
        find: '.superui-mobile-header__title',
        side: 'bottom',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'One or two things people can do here.',
        find: '.superui-mobile-header__action',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
