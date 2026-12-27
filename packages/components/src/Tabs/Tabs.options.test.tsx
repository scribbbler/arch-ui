import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { SegmentedControl, type SegmentedControlOption } from '../SegmentedControl';
import { createStyleResolver } from '../test-utils/cascade';
import { Tabs, type TabItem, type TabsProps } from './Tabs';

/* Extra content, manual activation, the end of the row, crowded rows and right-to-left. */

const TABS: TabItem[] = [
  { value: 'projects', label: 'Projects', content: 'Projects panel', description: '12 this week', artwork: <svg /> },
  { value: 'members', label: 'Members', content: 'Members panel', badge: <b>3</b> },
  { value: 'files', label: 'Files', content: 'Files panel' },
];
const tab = (name: RegExp | string) => screen.getByRole('tab', { name });
const key = (name: string) => fireEvent.keyDown(document.activeElement as Element, { key: name });

function Example({ start = 'projects', onChange, ...props }: Partial<TabsProps> & { start?: string }) {
  const [value, setValue] = useState(start);
  return <Tabs tabs={TABS} activeValue={value} onChange={(next) => { setValue(next); onChange?.(next); }} aria-label="Workspace" {...props} />;
}

afterEach(() => vi.restoreAllMocks());

describe('Tabs — more in a tab', () => {
  it('reads the second line and the badge with the label', async () => {
    const { container } = render(<Example />);
    expect(tab('Projects 12 this week')).toBeInTheDocument();
    expect(tab(/^Members\s*3$/)).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Workspace' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Tabs — manual activation', () => {
  it('moves focus with the arrows, and opens with Enter', async () => {
    const onChange = vi.fn();
    render(<Example activation="manual" onChange={onChange} />);
    tab(/Projects/).focus();
    key('ArrowRight');
    expect(tab(/Members/)).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    expect(tab(/Members/)).toHaveAttribute('tabindex', '0');
    expect(tab(/Projects/)).toHaveAttribute('tabindex', '-1');
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('members');
  });

  it('comes back to the active tab', () => {
    render(<Example activation="manual" />);
    tab(/Projects/).focus();
    key('End');
    fireEvent.blur(tab('Files'));
    expect(tab(/Projects/)).toHaveAttribute('tabindex', '0');
    expect(tab('Files')).toHaveAttribute('tabindex', '-1');
  });
});

describe('Tabs — the row', () => {
  it('can be reached when activeValue matches nothing', () => {
    render(<Example start="none" />);
    expect(tab(/Projects/)).toHaveAttribute('tabindex', '0');
  });

  it('keeps something at the end, outside the list of tabs', () => {
    const { rerender } = render(<Example endContent={<button>Add</button>} />);
    expect(screen.getByRole('tablist')).not.toContainElement(screen.getByRole('button', { name: 'Add' }));
    rerender(<Example orientation="vertical" endContent={<button>Add</button>} />);
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument();
  });

  it('draws the grey line under the end too', () => {
    const { container } = render(<Example endContent={<button>Add</button>} />);
    const resolve = createStyleResolver(['Tabs/Tabs.css']);
    expect(resolve(container.firstElementChild as Element, 'grid-template-columns')).toBe('minmax(0, 1fr) auto');
  });

  it('scrolls to the active tab, and only the row', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const at = this.id.endsWith('-tab-files') ? [500, 600] : [0, 300];
      return { left: at[0], right: at[1], width: at[1] - at[0], height: 40, top: 0 } as DOMRect;
    });
    render(<Example start="files" />);
    expect(screen.getByRole('tablist').scrollLeft).toBe(332);
  });

  it('swaps the arrow keys in a right-to-left page', () => {
    render(<><style>{'* { direction: rtl; }'}</style><Example /></>);
    tab(/Projects/).focus();
    key('ArrowLeft');
    expect(tab(/Members/)).toHaveAttribute('aria-selected', 'true');
  });
});

describe('Tabs — the sliding line', () => {
  const animate = vi.fn();
  const setUp = (isStill: boolean) => {
    animate.mockClear();
    Object.defineProperty(HTMLElement.prototype, 'animate', { value: animate, configurable: true });
    vi.stubGlobal('matchMedia', () => ({ matches: isStill }));
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const left = this.id.endsWith('-tab-members') ? 100 : 0;
      return { left, right: left + 100, width: left ? 50 : 100, height: 40, top: 0 } as DOMRect;
    });
    const style = document.createElement('style');
    style.textContent = '* { --motion-semantic-duration-normal: 200ms; }';
    document.head.append(style);
    return () => {
      style.remove();
      Reflect.deleteProperty(HTMLElement.prototype, 'animate');
      vi.unstubAllGlobals();
    };
  };

  it.each([
    ['slides from the last tab', true, false, 1],
    ['stays still by default', undefined, false, 0],
    ['stays still for people who asked for less motion', true, true, 0],
  ])('%s', async (_, isAnimated, isStill, times) => {
    const cleanUp = setUp(isStill);
    render(<Example isAnimated={isAnimated} />);
    expect(animate).not.toHaveBeenCalled();
    await userEvent.click(tab(/Members/));
    expect(animate).toHaveBeenCalledTimes(times);
    if (times) expect(animate.mock.calls[0][0].transform).toEqual(['translateX(-100px) scaleX(2)', 'none']);
    cleanUp();
  });
});

describe('SegmentedControl — more in a segment', () => {
  const OPTIONS: SegmentedControlOption[] = [
    { id: 'list', label: 'List', artwork: <svg />, description: '4 projects' },
    { id: 'map', label: 'Map', artwork: <svg />, isLabelHidden: true },
    { id: 'dates', label: 'Dates', disabled: true },
    { id: 'people', label: 'People', badge: <b>2</b> },
  ];
  const radio = (name: RegExp | string) => screen.getByRole('radio', { name });
  function View({ start = 'list', onChange }: { start?: string; onChange?: (id: string) => void }) {
    const [id, setId] = useState(start);
    return <SegmentedControl aria-label="Show as" options={OPTIONS} activeId={id} onChange={(next) => { setId(next); onChange?.(next); }} />;
  }

  it('names every segment, also the ones with only an icon', async () => {
    const { container } = render(<View />);
    expect(screen.getByRole('radiogroup', { name: 'Show as' })).toBeInTheDocument();
    expect(radio('List 4 projects')).toBeInTheDocument();
    expect(radio('Map')).not.toHaveTextContent('Map');
    expect(radio(/^People\s*2$/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('skips a disabled segment', async () => {
    const onChange = vi.fn();
    render(<View start="map" onChange={onChange} />);
    radio('Map').focus();
    key('ArrowRight');
    expect(onChange).toHaveBeenCalledWith('people');
    await userEvent.click(radio('Dates'));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('can be reached when the chosen segment is disabled', () => {
    render(<View start="dates" />);
    expect(radio(/List/)).toHaveAttribute('tabindex', '0');
  });

  it('scrolls when it is crowded', () => {
    render(<View />);
    const resolve = createStyleResolver(['SegmentedControl/SegmentedControl.css']);
    expect(resolve(screen.getByRole('radiogroup'), 'overflow')).toBe('auto hidden');
    expect(resolve(radio('Map'), 'min-inline-size')).toBe('min-content');
  });
});
