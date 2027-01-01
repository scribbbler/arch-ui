import React from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Tag, type TagProps } from '../../../../../packages/components/src/Tag';
import type { BookingStatus } from './data';

const looks: Record<BookingStatus, { variant: TagProps['variant']; icon?: React.ReactNode }> = {
  New: { variant: 'warning', icon: <ScheduleIcon filled /> },
  Confirmed: { variant: 'success', icon: <CheckCircleIcon filled /> },
  Staying: { variant: 'info', icon: <HomeIcon filled /> },
  Past: { variant: 'neutral' },
  Canceled: { variant: 'danger', icon: <CancelIcon filled /> },
};

export function StatusTag({ status }: { status: BookingStatus }) {
  const { variant, icon } = looks[status];
  return (
    <Tag variant={variant} icon={icon && <Icon size="small">{icon}</Icon>}>
      {status}
    </Tag>
  );
}
