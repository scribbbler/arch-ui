import React from 'react';
import { FieldGroup, FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { PaymentCard } from '../../../../packages/components/src/PaymentCard';
import { PaymentCardCode } from '../../../../packages/components/src/PaymentCardCode';
import { PaymentCardExpiry } from '../../../../packages/components/src/PaymentCardExpiry';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <FormControl>
        <FormLabel>Card details</FormLabel>
        <FieldGroup>
          <PaymentCard defaultValue="4242 4242" />
          <PaymentCardExpiry />
          <PaymentCardCode />
        </FieldGroup>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'recommended',
        use: 'Names the whole group. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Card icon',
        need: 'required',
        use: 'Shows the brand once it is known.',
        find: '.superui-payment-card__indicator',
        side: 'start',
      },
      {
        name: 'Card number',
        need: 'required',
        use: 'Adds the spaces while people type.',
        find: '.superui-payment-card__input',
        side: 'top',
        isJoined: true,
      },
      {
        name: 'Expiry date',
        need: 'recommended',
        use: 'The month and year.',
        find: '[autocomplete="cc-exp"]',
        side: 'bottom',
        isJoined: true,
      },
      {
        name: 'Security code',
        need: 'recommended',
        use: 'The short code on the card.',
        find: '[autocomplete="cc-csc"]',
        side: 'bottom',
        isJoined: true,
      },
    ],
  },
] satisfies AnatomyData;
