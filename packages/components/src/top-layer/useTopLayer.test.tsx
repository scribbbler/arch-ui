import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, Datepicker, Timepicker, TimezonePicker } from '../index';
import { createStyleResolver, readSource } from '../test-utils/cascade';

/** jsdom has no top layer or anchor positioning, so this checks how they are set up. */

const fields = [
  ['Combobox', <Combobox key="field" options={[{ id: 'ca', label: 'Canada' }]} />],
  ['Datepicker', <Datepicker key="field" aria-label="Date" />],
  ['Timepicker', <Timepicker key="field" aria-label="Time" />],
  ['TimezonePicker', <TimezonePicker key="field" aria-label="Timezone" />],
] as const;

const showPopover = vi.fn();

const mockBrowser = (supports: (property: string) => boolean) => {
  vi.stubGlobal('CSS', { supports });
  Object.assign(HTMLElement.prototype, { showPopover });
};

const openPopup = async (field: React.ReactNode) => {
  const user = userEvent.setup();
  const { container } = render(<div className="overlay">{field}</div>);
  const input = container.querySelector('input');
  if (!input) throw new Error('No input');
  await user.click(input);
  /* jsdom counts anything with a popover attribute as hidden. */
  const role = input.getAttribute('aria-haspopup') === 'dialog' ? 'dialog' : 'listbox';
  const popup = await screen.findByRole(role, { hidden: true });
  return { popup, input };
};

afterEach(() => {
  vi.unstubAllGlobals();
  showPopover.mockReset();
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
});

describe.each(fields)('%s popup', (name, field) => {
  const getStyle = createStyleResolver(['top-layer/top-layer.css', `${name}/${name}.css`]);

  it('shows above everything else, by its own field', async () => {
    mockBrowser(() => true);
    const focused: boolean[] = [];
    showPopover.mockImplementation(function (this: HTMLElement) {
      focused.push(this.contains(document.activeElement));
    });
    const { popup, input } = await openPopup(field);
    expect(popup).toHaveAttribute('popover', 'manual');
    expect(showPopover.mock.contexts).toEqual([popup]);
    /* Nothing in it can be focused before it shows. */
    expect(focused).toEqual([false]);
    expect(getStyle(popup, 'position')).toBe('fixed');
    expect(popup.style.top).toBe('');

    const scope = popup.closest('.superui-popup-scope');
    expect(popup.closest('.overlay')).toContainElement(scope as HTMLElement);
    expect(input.closest('.superui-popup-scope')).toBe(scope);
    expect(input.closest('.superui-popup-anchor')).not.toBeNull();
  });

  it.each(['anchor-scope', 'position-area'])('stays as it was without %s', async (missing) => {
    mockBrowser((property) => property !== missing);
    const { popup } = await openPopup(field);
    expect(popup).not.toHaveAttribute('popover');
    expect(showPopover).not.toHaveBeenCalled();
    expect(getStyle(popup, 'position')).toBe('absolute');
    /* Combobox measures its field instead, and shows the list outside the overlay. */
    expect(popup.closest('.overlay') === null).toBe(name === 'Combobox');
    expect(popup.style.top !== '').toBe(name === 'Combobox');
  });
});

describe('Top layer styles', () => {
  /* jsdom drops these properties, so this reads the source. */
  const css = readSource('top-layer/top-layer.css');

  it('ties each popup to its own field', () => {
    const [name] = css.match(/(?<=anchor-name: )--[\w-]+/) ?? [];
    expect(name).toBeDefined();
    expect(css).toContain(`anchor-scope: ${name};`);
    expect(css).toContain(`position-anchor: ${name};`);
  });

  it.each(['top-layer/top-layer.css', 'Datepicker/Datepicker.css'])(
    'has every fallback that %s names',
    (path) => {
      const source = readSource(path);
      const value = source.match(/position-try-fallbacks:([^;]+);/)?.[1] ?? '';
      expect(value).toMatch(/^\s*flip-block/);
      const names: string[] = value.match(/--[\w-]+/g) ?? [];
      expect(names.length).toBeGreaterThan(0);
      names.forEach((name) => expect(source).toContain(`@position-try ${name} {`));
    }
  );
});
