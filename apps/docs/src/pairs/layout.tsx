import React from 'react';
import { LayoutContent, LayoutHeader, LayoutSidebar } from '../../../../packages/components/src/Layout';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';
import { SmallPage } from '../samples/layout';

const SHOES = ['Running shoes, €80', 'Rain boots, €45', 'Sandals, €30'];

/* Both are drawings: the real layout follows the screen, not the box it is in. */
const showShop = (isPhone: boolean) =>
  function Shop() {
    return (
      <div className="docs-layout-screen">
        <SmallPage isPhone={isPhone}>
          <LayoutHeader>Shoes</LayoutHeader>
          <LayoutSidebar aria-label="Filters">
            <Stack gap="spacing-component-small">
              <span>Size 38 to 40</span>
              <span>Waterproof</span>
            </Stack>
          </LayoutSidebar>
          <LayoutContent as="div">
            <Stack gap="spacing-component-medium">
              {SHOES.map((shoe) => (
                <span key={shoe}>{shoe}</span>
              ))}
            </Stack>
          </LayoutContent>
        </SmallPage>
      </div>
    );
  };

const ARTICLE =
  'The path starts behind the station. It follows the river for an hour, and then climbs up to the old mill. ' +
  'From there you see the whole valley, and on clear days even the sea. Take water with you, as the shop at the mill opens only on weekends.';

const showArticle = (isFixed: boolean) =>
  function Article() {
    return (
      <div className="docs-layout-screen docs-layout-screen--wide">
        <SmallPage>
          <LayoutHeader>Walks</LayoutHeader>
          <LayoutContent as="div">
            <div className={isFixed ? 'docs-layout-text' : undefined}>{ARTICLE}</div>
          </LayoutContent>
        </SmallPage>
      </div>
    );
  };

export default [
  {
    isFull: true,
    isStill: true,
    do: { show: showShop(true), reason: 'The filters stand above the shoes, and both have the whole width.' },
    dont: { show: showShop(false), reason: 'The sidebar takes half of the phone, and the shoes get what is left.' },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: showArticle(true), reason: 'Short lines are easy to follow, also on a wide screen.' },
    dont: { show: showArticle(false), reason: 'The lines run across the whole screen, and people lose their place.' },
  },
] satisfies Pair[];
