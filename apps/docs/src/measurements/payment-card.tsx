import React from 'react';
import { PaymentCard, type PaymentCardSize } from '../../../../packages/components/src/PaymentCard';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <PaymentCard size={value as PaymentCardSize} aria-label={name} defaultValue="4242 4242" />
  ),
  show: (size) => <PaymentCard size={size as PaymentCardSize} aria-label="Card number" defaultValue="4242" />,
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-payment-card.superui-payment-card--{size} .superui-payment-card__input',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-payment-card.superui-payment-card--{size} .superui-payment-card__indicator',
      property: 'inset-inline-start',
      area: 'before',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-payment-card.superui-payment-card--{size} .superui-payment-card__input',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-payment-card.superui-payment-card--{size} .superui-payment-card__input',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-payment-card.superui-payment-card--{size} .superui-payment-card__input',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-payment-card.superui-payment-card--{size} .superui-payment-card__input',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
