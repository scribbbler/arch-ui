import React from 'react';
import { Inline } from '../../../../packages/components/src/Inline';
import { Tag } from '../../../../packages/components/src/Tag';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Inline gap="spacing-component-xsmall">
          <Tag variant="success">Paid</Tag>
          <Tag variant="danger">Overdue</Tag>
        </Inline>
      ),
      reason: 'The words say it without the color.',
    },
    dont: {
      show: () => (
        <Inline gap="spacing-component-xsmall">
          <Tag variant="success">Invoice</Tag>
          <Tag variant="danger">Invoice</Tag>
        </Inline>
      ),
      reason: 'Without color, these two look the same.',
    },
  },
] satisfies Pair[];
