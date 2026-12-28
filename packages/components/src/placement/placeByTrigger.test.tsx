import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Popover } from '../Popover';
import { Tooltip } from '../Tooltip';
import { createStyleResolver } from '../test-utils/cascade';
import type { Side } from './placeByTrigger';

/** jsdom has no layout, so every size comes from here. The gap comes from a token. */

const tokens = document.createElement('style');
tokens.textContent = '* { --spacing-component-small: 8px; }';

const layout = { width: 1000, height: 800, panel: [200, 100], trigger: [0, 0] };
/** The trigger is always 40 by 40. */
const setLayout = (change: Partial<typeof layout>) => Object.assign(layout, change);

beforeEach(() => {
  setLayout({ width: 1000, height: 800, panel: [200, 100], trigger: [480, 380] });
  document.head.append(tokens);
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockImplementation(() => layout.width);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockImplementation(() => layout.height);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return this.matches('[role="dialog"], [role="tooltip"]')
      ? new DOMRect(0, 0, layout.panel[0], layout.panel[1])
      : new DOMRect(layout.trigger[0], layout.trigger[1], 40, 40);
  });
});

afterEach(() => {
  tokens.remove();
  vi.restoreAllMocks();
});

const place = (panel: HTMLElement) => [parseFloat(panel.style.left), parseFloat(panel.style.top)];

const openPopover = (position: Side) => {
  render(
    <Popover isOpen showArrow position={position} onClose={() => undefined} content="Details">
      <button>Open</button>
    </Popover>
  );
  return screen.getByRole('dialog');
};

const openTooltip = async (position: Side) => {
  render(
    <Tooltip content="Details" position={position} delay={0}>
      <button>Open</button>
    </Tooltip>
  );
  fireEvent.mouseEnter(screen.getByRole('button'));
  const panel = screen.getByRole('tooltip');
  await waitFor(() => expect(panel).toHaveClass('superui-tooltip--visible'));
  /* It is placed just after it shows. */
  await act(async () => undefined);
  return panel;
};

/* The panel is 200 by 100 in a window of 1000 by 800, unless a case says otherwise. */
const cases: { name: string; position: Side; at: number[]; width?: number; expected: number[]; side: Side }[] = [
  { name: 'keeps start', position: 'start', at: [480, 380], expected: [272, 350], side: 'start' },
  { name: 'keeps end', position: 'end', at: [480, 380], expected: [528, 350], side: 'end' },
  { name: 'keeps top', position: 'top', at: [480, 380], expected: [400, 272], side: 'top' },
  { name: 'keeps bottom', position: 'bottom', at: [480, 380], expected: [400, 428], side: 'bottom' },
  { name: 'moves start to the other side', position: 'start', at: [10, 380], expected: [58, 350], side: 'end' },
  { name: 'moves end to the other side', position: 'end', at: [950, 380], expected: [742, 350], side: 'start' },
  { name: 'moves top below', position: 'top', at: [480, 10], expected: [400, 58], side: 'bottom' },
  { name: 'moves bottom above', position: 'bottom', at: [480, 750], expected: [400, 642], side: 'top' },
  { name: 'slides down from the top edge', position: 'end', at: [480, 0], expected: [528, 8], side: 'end' },
  { name: 'slides up from the bottom edge', position: 'start', at: [480, 760], expected: [272, 692], side: 'start' },
  { name: 'goes below on a narrow screen', position: 'start', at: [180, 380], width: 390, expected: [100, 428], side: 'bottom' },
  { name: 'goes above at the foot of a narrow screen', position: 'end', at: [180, 750], width: 390, expected: [100, 642], side: 'top' },
];

describe.each(cases)('$name', ({ position, at, width = 1000, expected, side }) => {
  beforeEach(() => setLayout({ trigger: at, width }));

  it('in Popover', () => {
    const panel = openPopover(position);
    expect(place(panel)).toEqual(expected);
    expect(panel).toHaveClass(`superui-popover--arrow-${side}`);
  });

  it('in Tooltip', async () => {
    expect(place(await openTooltip(position))).toEqual(expected);
  });
});

describe('Staying by the trigger', () => {
  const scroll = (trigger: number[]) => {
    setLayout({ trigger });
    act(() => void document.body.dispatchEvent(new Event('scroll')));
  };

  it('places the panel again when anything scrolls', () => {
    const panel = openPopover('bottom');
    scroll([480, 700]);
    expect(place(panel)).toEqual([400, 592]);
    expect(panel).toHaveClass('superui-popover--arrow-top');
  });

  it('does the same for a tooltip', async () => {
    const panel = await openTooltip('top');
    scroll([480, 20]);
    expect(place(panel)).toEqual([400, 68]);
  });

  it('places the panel again when the window changes size', () => {
    const panel = openPopover('end');
    setLayout({ width: 600 });
    act(() => void window.dispatchEvent(new Event('resize')));
    expect(place(panel)).toEqual([272, 350]);
  });

  it('leaves the window together with the trigger', () => {
    const panel = openPopover('end');
    scroll([480, -100]);
    /* The panel starts where the trigger ends, above the window. */
    expect(place(panel)).toEqual([528, -60]);
  });

  it('hides the arrow only while it would miss the trigger', () => {
    const panel = openPopover('end');
    const arrows = () => panel.querySelectorAll('.superui-popover__arrow').length;
    expect(arrows()).toBe(1);
    scroll([480, 0]);
    expect(arrows()).toBe(0);
    scroll([480, 380]);
    expect(arrows()).toBe(1);
  });

  it('covers the trigger a little rather than leave a window that is too short', () => {
    setLayout({ height: 150, trigger: [480, 50] });
    const panel = openPopover('bottom');
    expect(place(panel)).toEqual([400, 42]);
    expect(panel.querySelector('.superui-popover__arrow')).toBeNull();
  });

  it('starts a panel taller than the window at its top edge, where people can reach it', () => {
    setLayout({ height: 300, panel: [200, 900], trigger: [480, 20] });
    expect(place(openPopover('end'))).toEqual([528, 8]);
  });

  it('stops listening when the panel closes', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const count = (spy: typeof add | typeof remove) =>
      spy.mock.calls.filter(([type]) => type === 'scroll' || type === 'resize').length;
    const { unmount } = render(
      <Popover isOpen onClose={() => undefined} content="Details">
        <button>Open</button>
      </Popover>
    );
    expect(count(add)).toBeGreaterThan(0);
    unmount();
    expect(count(remove)).toBe(count(add));
  });
});

describe('Panel width', () => {
  it.each(['Popover', 'Tooltip'])('does not depend on where a %s is, and fits the window', (name) => {
    const getStyle = createStyleResolver([`${name}/${name}.css`]);
    const panel = document.createElement('div');
    panel.className = `superui-${name.toLowerCase()}`;
    expect(getStyle(panel, 'inline-size')).toBe('max-content');
    expect(getStyle(panel, 'max-inline-size')).toContain('100% - 2 *');
  });
});
