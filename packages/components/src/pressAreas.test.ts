import { describe, expect, it } from 'vitest';
import { listSources, readSource } from './test-utils/cascade';

/* An unseen layer can make a control easier to press. But it lies over whatever comes before it on
   the page, so a press on one row picked the next. A test here can't see what covers what: that is
   checked with a real browser, in apps/storybook/visual-tests/press-areas.spec.ts. This finds the
   layers that reach outside their own part, so that nobody adds one without a reason. See
   decision 0062. */

/** The layers that may reach outside, by file, and why they never cover something else to press. */
const ALLOWED: Record<string, string> = {
  'Alert/Alert.css': 'no more than the space around the close button',
  'Banner/Banner.css': 'no more than the space around the close button',
  'Button/Button.css': 'the ring of the spinner, inside the button',
  'CheckboxGroup/CheckboxGroup.css': 'half of the space between two choices, and nothing outside the group',
  'DndList/DndList.css': 'the space around the handle, inside its row',
  'MapLabel/MapLabel.css': 'the app picks the places on a map, and the page says to also show a list',
  'MapMarker/MapMarker.css': 'the app picks the places on a map, and the page says to also show a list',
  'Modal/Modal.css': 'no more than the space around the close button',
  'Notification/Notification.css': 'no more than the space around the close button',
  'PageControl/PageControl.css': 'half of the space between two dots, and nothing outside the row',
  'PlaceMarker/PlaceMarker.css': 'the app picks the places on a map, and the page says to also show a list',
  'Popover/Popover.css': 'the way from the button to a popover that opens on hover',
  'ProgressSteps/ProgressSteps.css': 'the line between two steps',
  'RadioGroup/RadioGroup.css': 'half of the space between two choices, and nothing outside the group',
  'Sheet/Sheet.css': 'down to the title of the sheet, but not over it',
  'SlideButton/SlideButton.css': 'the space around the handle, inside its track',
  'SystemBanner/SystemBanner.css': 'no more than the space around the close button',
  'Tag/Tag.css': 'the border of the tag itself',
  'Toast/Toast.css': 'no more than the space around the close button',
};

/** Layers made with ::before or ::after that take presses and are larger than their part. */
const getLargeLayers = (css: string) =>
  [...css.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
    ([, selector, body]) =>
      /::(before|after)/.test(selector) &&
      /position:\s*absolute/.test(body) &&
      !/pointer-events:\s*none/.test(body) &&
      (/--size-target-minimum/.test(body) ||
        /(^|\s)inset[\w-]*:[^;]*(\*\s*-1\b|-1\s*\*|\/\s*-2)/.test(body) ||
        /(block|inline)-size:[^;]*100%\s*\+/.test(body))
  );

describe('areas to press', () => {
  const found = listSources()
    .filter((path) => path.endsWith('.css') && getLargeLayers(readSource(path)).length > 0)
    .sort();

  it('reach outside what people see only where that is safe', () => {
    expect(found).toEqual(Object.keys(ALLOWED).sort());
  });

  it('finds a layer that is too large', () => {
    expect(getLargeLayers(".a::before { content: ''; position: absolute; min-block-size: var(--size-target-minimum); }")).toHaveLength(1);
    expect(getLargeLayers(".a::before { content: ''; position: absolute; inset: calc(-1 * var(--b)); }")).toHaveLength(1);
    expect(getLargeLayers(".a::before { content: ''; position: absolute; inset: 0; }")).toHaveLength(0);
  });
});
