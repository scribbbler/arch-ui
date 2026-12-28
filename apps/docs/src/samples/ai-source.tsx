/* The live examples on the page of AI source. */
import React from 'react';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { AiSource, AiSourceList } from '../../../../packages/components/src/AiSource';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

const COSTS = {
  title: 'Travel costs',
  href: '#travel-costs',
  detail: 'Staff handbook, page 12',
  excerpt: 'Send in travel costs within 30 days, with a photo of each receipt.',
};

export const SourcesOfAnAnswer = () => (
  <Stack gap="spacing-component-large">
    <Paragraph as="div">
      You have 30 days to send in your travel costs. <AiSource number={1} title="Travel costs" href="#travel-costs" />
    </Paragraph>
    <AiSourceList items={[COSTS, { title: 'Payment dates', href: '#payment-dates', detail: 'Updated today' }]} />
  </Stack>
);

export const WithPassage = () => (
  <AiSourceList
    items={[
      {
        title: 'Charger test results',
        href: '#charger-tests',
        detail: 'Tested in March',
        excerpt: 'Charger A works with Model 4. Model 7 has not been tested.',
      },
    ]}
  />
);

export const GoneSource = () => (
  <AiSourceList items={[{ title: 'Travel costs, last year', detail: 'Staff handbook', isUnavailable: true }]} />
);

export const LinkInAnswer = () => (
  <Paragraph>
    You can change the address in <Link href="#your-orders">your orders</Link>.
  </Paragraph>
);

/** A whole answer that people can check. */
export const CheckedAnswer = () => (
  <Stack gap="spacing-component-xlarge">
    <AiMessage from="person">Can I return a laptop that I opened?</AiMessage>
    <AiMessage
      name="Shop helper"
      sources={
        <AiSourceList
          items={[
            {
              title: 'Returns',
              href: '#returns',
              detail: 'Shop rules, changed on May 2',
              excerpt: 'You can return opened devices within 14 days. Delete your own files first.',
            },
            { title: 'Laptops, questions and answers', href: '#laptops', detail: 'Help center' },
          ]}
        />
      }
    >
      <p>
        Yes, within 14 days. <AiSource number={1} title="Returns" href="#returns" />
      </p>
      <p>Delete your files before you send it back.</p>
    </AiMessage>
  </Stack>
);
