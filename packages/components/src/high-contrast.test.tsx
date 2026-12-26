import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStyleResolver, type Pseudo, type State } from './test-utils/cascade';
import { Accordion } from './Accordion';
import { AppNavBar } from './AppNavBar';
import { Banner } from './Banner';
import { BottomNavigation } from './BottomNavigation';
import { Button, type ButtonKind } from './Button';
import { Checkbox } from './Checkbox';
import { CheckboxV2 } from './CheckboxV2';
import { Combobox } from './Combobox';
import { Datepicker } from './Datepicker';
import { Dialog } from './Dialog';
import { DndList } from './DndList';
import { Drawer } from './Drawer';
import { FileUpload } from './FileUpload';
import { FormControl, FormLabel } from './FormControl';
import { Menu } from './Menu';
import { Modal } from './Modal';
import { PageControl } from './PageControl';
import { Pagination } from './Pagination';
import { PhoneInput } from './PhoneInput';
import { Radio } from './Radio';
import { RadioV2 } from './RadioV2';
import { SegmentedControl } from './SegmentedControl';
import { Sheet } from './Sheet';
import { SideNavigation } from './SideNavigation';
import { Slider } from './Slider';
import { Snackbar } from './Snackbar';
import { Stepper } from './Stepper';
import { SystemBanner } from './SystemBanner';
import { Tabs } from './Tabs';
import { TabsMotion } from './TabsMotion';
import { Tag } from './Tag';
import { TagGroup } from './TagGroup';
import { Tile } from './Tile';
import { Timepicker } from './Timepicker';
import { TimezonePicker } from './TimezonePicker';
import { Toast } from './Toast';
import { TileGroup } from './TileGroup';
import { Toggle } from './Toggle';
import { Tooltip } from './Tooltip';
import { TreeView } from './TreeView';

/**
 * In high contrast mode the browser removes fills and shadows, and gives everything the same
 * colors. These tests check that selected and disabled still differ from the rest.
 * See test-utils/cascade.ts for how styles are resolved. It can't check painting.
 */

const noop = () => undefined;

const createResolver = (name: string) =>
  createStyleResolver([...new Set(['Button/Button.css', `${name}/${name}.css`])], {
    queries: { '(forced-colors: active)': true, '(width >= 600px)': true },
  });

const get = (selector: string) => {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
};

const chosen = { 'background-color': 'highlight', color: 'highlighttext', 'forced-color-adjust': 'none' };
const chosenDisabled = { 'background-color': 'graytext', color: 'canvas' };
const gray = { color: 'graytext' };

type Case = [
  what: string,
  folder: string,
  element: ReactElement,
  selector: string,
  expected: Record<string, string>,
  pseudo?: Pseudo,
];

const options = ['a', 'b'].map((id) => ({ id, label: id }));
const links = [
  { itemId: 'a', title: 'A', href: '#a' },
  { itemId: 'b', title: 'B', href: '#b' },
  { itemId: 'c', title: 'C', href: '#c', disabled: true },
];
const tabs = [
  { value: 'a', label: 'A', content: 'A' },
  { value: 'b', label: 'B', content: 'B', disabled: true },
];

const cases: Case[] = [
  /* Selected */
  ['the chosen segment', 'SegmentedControl', <SegmentedControl options={options} activeId="b" onChange={noop} />, '[aria-checked="true"]', chosen],
  ['the chosen segment, disabled', 'SegmentedControl', <SegmentedControl disabled options={options} activeId="b" onChange={noop} />, '[aria-checked="true"]', chosenDisabled],
  ['the current page', 'Pagination', <Pagination totalPages={3} currentPage={2} onChange={noop} />, '[aria-current="page"]', { ...chosen, 'outline-color': 'highlight' }],
  ['the current dot', 'PageControl', <PageControl numPages={3} currentPage={1} onChange={noop} />, '[aria-selected="true"]', { 'background-color': 'highlight' }],
  ['another dot', 'PageControl', <PageControl numPages={3} currentPage={1} onChange={noop} />, '[aria-selected="false"]', { 'background-color': 'buttontext' }],
  ['a checked tag', 'Tag', <Tag clickable isChecked variant="primary">A</Tag>, '.superui-tag', chosen],
  ['a checked tag, disabled', 'Tag', <Tag clickable isChecked disabled>A</Tag>, '.superui-tag', chosenDisabled],
  ['a selected tile', 'Tile', <Tile selected>A</Tile>, '.superui-tile', { border: 'calc(2 * var(--border-width-strong)) solid highlight' }, '::after'],
  ['another tile', 'Tile', <Tile>A</Tile>, '.superui-tile', { border: 'var(--border-width-default) solid buttontext' }, '::after'],
  ['the selected tree item', 'TreeView', <TreeView items={options} selectedId="b" />, '[aria-selected="true"] > .superui-tree-view__node-content', chosen],
  ['the active tab', 'Tabs', <Tabs tabs={tabs} activeValue="a" onChange={noop} />, '[aria-selected="true"]', { 'border-color': 'highlight' }, '::after'],
  ['the line of TabsMotion', 'TabsMotion', <TabsMotion tabs={[{ key: 'a', label: 'A' }]} activeKey="a" onChange={noop} />, '.superui-tabs-motion__indicator', { 'background-color': 'highlight' }],
  ['the current link', 'AppNavBar', <AppNavBar items={[{ label: 'A', active: true }]} />, '.superui-app-nav-bar__item', { 'border-block-end-color': 'highlight' }],
  ['another link', 'AppNavBar', <AppNavBar items={[{ label: 'A' }]} />, '.superui-app-nav-bar__item', { 'border-block-end-color': 'canvas' }],
  ['the current side link', 'SideNavigation', <SideNavigation items={links} activeItemId="a" />, '[href="#a"]', { 'border-inline-start-color': 'highlight' }],
  ['another side link', 'SideNavigation', <SideNavigation items={links} activeItemId="a" />, '[href="#b"]', { 'border-inline-start-color': 'canvas' }],
  ['the current collapsed side link', 'SideNavigation', <SideNavigation collapsed items={links} activeItemId="a" />, '[href="#a"]', { 'border-inline-start-color': 'highlight' }],
  ['the current bottom item', 'BottomNavigation', <BottomNavigation items={[{ key: 'a', label: 'A', icon: null }]} activeKey="a" />, '.superui-bottom-navigation__item', chosen],

  /* Disabled */
  ['a disabled link that looks like a button', 'Button', <Button as="a" href="#a" disabled>A</Button>, 'a', gray],
  ['a disabled tag', 'Tag', <Tag clickable disabled>A</Tag>, '.superui-tag', { ...gray, 'border-color': 'graytext' }],
  ['a tag in a disabled group', 'TagGroup', <TagGroup disabled tags={options} />, '.superui-tag', { ...gray, 'border-color': 'graytext' }],
  ['a disabled tile', 'Tile', <Tile disabled>A</Tile>, '.superui-tile', gray],
  ['the outline of a disabled tile', 'Tile', <Tile selected disabled>A</Tile>, '.superui-tile', { 'border-color': 'graytext' }, '::after'],
  ['a disabled tab', 'Tabs', <Tabs tabs={tabs} activeValue="a" onChange={noop} />, '[aria-disabled="true"]', gray],
  ['a disabled side link', 'SideNavigation', <SideNavigation items={links} />, '[aria-disabled="true"]', gray],
  ['a disabled accordion item', 'Accordion', <Accordion items={[{ title: 'A', content: 'A', disabled: true }]} />, '[aria-disabled="true"]', gray],
  ['its icon', 'Accordion', <Accordion items={[{ title: 'A', content: 'A', disabled: true }]} />, '.superui-accordion__icon', gray],
  ['a disabled menu item', 'Menu', <Menu items={[{ label: 'A', disabled: true }]} />, '[aria-disabled="true"]', gray],
  ['a disabled drop zone', 'FileUpload', <FileUpload disabled label="A">A</FileUpload>, '.superui-file-upload__zone', { ...gray, 'border-color': 'graytext' }],
  ['a disabled form label', 'FormControl', <FormControl disabled><FormLabel>A</FormLabel></FormControl>, '.superui-form-label', gray],
  ['a disabled combobox', 'Combobox', <Combobox disabled options={options} value={null} onChange={noop} />, '.superui-combobox__control', { 'border-color': 'graytext' }],
  ['a disabled slider', 'Slider', <Slider label="A" disabled value={1} onChange={noop} />, 'input', gray],
  ['a disabled toggle', 'Toggle', <Toggle disabled checked onChange={noop}>A</Toggle>, '.superui-toggle__track', { ...gray, 'border-color': 'graytext' }],
  ...(
    [
      ['Checkbox', 'checkbox__box', <Checkbox disabled checked onChange={noop}>A</Checkbox>],
      ['CheckboxV2', 'checkbox-v2__box', <CheckboxV2 disabled checked onChange={noop} label="A" />],
      ['Radio', 'radio__circle', <Radio disabled checked value="a">A</Radio>],
      ['RadioV2', 'radio-v2__circle', <RadioV2 disabled checked label="A" />],
    ] as const
  ).flatMap(([folder, mark, element]): Case[] => [
    [`a disabled ${folder}`, folder, element, `.superui-${mark}`, { ...gray, 'border-color': 'graytext' }],
    [`the label of a disabled ${folder}`, folder, element, `.superui-${mark.split('__')[0]}__label`, gray],
  ]),
];

/* Something around it can turn the system colors off, such as a chosen row. The mark would then take the text color
   there, on a box that keeps its own fill. */
const marks: [folder: string, mark: string, element: ReactElement][] = [
  ['Checkbox', 'checkbox__box', <Checkbox checked onChange={noop}>A</Checkbox>],
  ['Checkbox', 'checkbox__box', <Checkbox indeterminate onChange={noop}>A</Checkbox>],
  ['CheckboxV2', 'checkbox-v2__box', <CheckboxV2 checked onChange={noop} label="A" />],
  ['CheckboxV2', 'checkbox-v2__box', <CheckboxV2 indeterminate onChange={noop} label="A" />],
  ['Radio', 'radio__circle', <Radio checked value="a">A</Radio>],
  ['RadioV2', 'radio-v2__circle', <RadioV2 checked label="A" />],
  ['Tile', 'tile__mark', <TileGroup legend="A" defaultValue="a"><Tile value="a" label="A" /></TileGroup>],
  ['Tile', 'tile__mark', <TileGroup legend="A" multiple defaultValue={['a']}><Tile value="a" label="A" /></TileGroup>],
  ['Toggle', 'toggle__track', <Toggle checked onChange={noop}>A</Toggle>],
];

describe('High contrast mode', () => {
  it.each(marks)('keeps the mark of a %s visible in any place (%s)', (folder, mark, element) => {
    render(element);
    const resolve = createResolver(folder);
    const box = get(`.superui-${mark}`);
    expect(resolve(box, 'forced-color-adjust')).toBe('auto');
    expect(resolve(box, 'color').toLowerCase()).toBe('canvastext');
    const icon = box.querySelector('svg');
    if (icon) expect(resolve(icon, 'color')).toMatch(/^(inherit)?$/);
  });

  it.each(cases)('shows %s', (_what, folder, element, selector, expected, pseudo) => {
    render(element);
    const resolve = createResolver(folder);
    for (const [property, value] of Object.entries(expected)) {
      expect(resolve(get(selector), property, [], pseudo).toLowerCase(), property).toBe(value);
    }
  });

  const kinds: ButtonKind[] = ['primary', 'secondary', 'tertiary', 'minimal', 'dangerPrimary', 'dangerSecondary', 'dangerTertiary'];
  const states: State[][] = [[], ['hover'], ['hover', 'active']];

  it.each(kinds)('shows a selected %s button, also while it is pressed', (kind) => {
    render(<Button kind={kind} isSelected>A</Button>);
    const resolve = createResolver('Button');
    for (const state of states) {
      for (const [property, value] of Object.entries({ ...chosen, 'background-image': 'none' })) {
        expect(resolve(screen.getByRole('button'), property, state).toLowerCase()).toBe(value);
      }
    }
    /* A ring in the color of the fill could not be seen. */
    expect(resolve(screen.getByRole('button'), 'outline', ['focus-visible']).toLowerCase()).toContain('canvastext');
  });

  it.each(kinds)('gives a %s button a frame that moves nothing', (kind) => {
    render(
      <>
        <Button kind={kind}>A</Button>
        <Button kind={kind} disabled>A</Button>
        <Button kind={kind} as="a" href="#a" disabled>A</Button>
      </>
    );
    const resolve = createResolver('Button');
    for (const button of [...screen.getAllByRole('button'), get('a')]) {
      expect(resolve(button, 'outline').toLowerCase()).toBe('var(--border-width-default) solid currentcolor');
      expect(resolve(button, 'outline-offset')).toBe(
        kind === 'minimal' ? 'var(--spacing-focus-offset)' : 'calc(-1 * var(--border-width-default))'
      );
      if (button.matches(':disabled')) continue;
      expect(resolve(button, 'outline', ['focus-visible'])).toBe('var(--button-ring-width) solid var(--color-border-focus)');
      expect(resolve(button, 'outline-offset', ['focus-visible'])).toBe('');
    }
    /* Only in high contrast mode. */
    const normal = createStyleResolver(['Button/Button.css'], { queries: { '(width >= 600px)': true } });
    expect(normal(screen.getAllByRole('button')[0], 'outline')).toBe('none');
  });

  it('shows the item of a DndList that is being dragged', () => {
    render(<DndList items={options} onChange={noop} />);
    const [item, other] = screen.getAllByRole('listitem');
    /* jsdom has no PointerEvent with a pointer type, so this picks it up with the keyboard. */
    fireEvent.click(item.querySelector('button') as HTMLButtonElement, { detail: 0 });
    const resolve = createResolver('DndList');
    expect(resolve(item, 'outline').toLowerCase()).toBe('var(--border-width-strong) solid highlight');
    expect(resolve(item, 'border-color').toLowerCase()).toBe('highlight');
    expect(resolve(other, 'outline')).toBe('');
  });

  it('shows a selected button that is disabled', () => {
    render(<Button kind="secondary" isSelected disabled>A</Button>);
    const resolve = createResolver('Button');
    expect(resolve(screen.getByRole('button'), 'background-color').toLowerCase()).toBe('graytext');
    expect(resolve(screen.getByRole('button'), 'color').toLowerCase()).toBe('canvas');
  });

  it('shows the chosen, disabled and focused options of a Combobox', () => {
    render(
      <Combobox aria-label="A" options={[...options, { id: 'c', label: 'c', disabled: true }]} value="b" onChange={noop} />
    );
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowUp' });
    const resolve = createResolver('Combobox');
    const [first, second, third] = screen.getAllByRole('option', { hidden: true });
    expect(resolve(second, 'background-color').toLowerCase()).toBe('highlight');
    expect(resolve(second, 'color').toLowerCase()).toBe('highlighttext');
    expect(resolve(third, 'color').toLowerCase()).toBe('graytext');
    expect(resolve(first, 'outline').toLowerCase()).toContain('currentcolor');

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    expectRing('Combobox', '.superui-combobox__option--selected');
  });

  /* The ring is at the edge of the fill. In the text color of the fill it would look like a
     smaller fill, so it takes the text color of the page, with a gap. */
  const expectRing = (folder: string, selector: string, within = selector) => {
    const resolve = createResolver(folder);
    const read = (property: string) =>
      resolve(get(selector), property, ['focus-visible'], '', get(within)).toLowerCase();
    expect(read('outline-color')).toBe('canvastext');
    expect(read('box-shadow')).toContain('canvas');
  };

  it('shows the focus ring of the chosen segment', () => {
    render(<SegmentedControl options={options} activeId="b" onChange={noop} />);
    expectRing('SegmentedControl', '[aria-checked="true"]');
  });

  it('shows the focus ring of the selected tree item', () => {
    render(<TreeView items={options} selectedId="b" />);
    expectRing('TreeView', '[aria-selected="true"] > .superui-tree-view__node-content', '[aria-selected="true"]');
  });

  it('shows the chosen time', () => {
    render(<Timepicker aria-label="A" value="01:00 AM" step={60} onChange={noop} />);
    fireEvent.click(screen.getByRole('combobox'));
    const option = get('.superui-timepicker__option--selected');
    expect(createResolver('Timepicker')(option, 'background-color').toLowerCase()).toBe('highlight');
    expectRing('Timepicker', '.superui-timepicker__option--selected');
  });

  it('shows the chosen day, and an outline round today only', () => {
    vi.useFakeTimers({ now: new Date(2025, 5, 15), toFake: ['Date'] });
    render(<Datepicker aria-label="A" value={new Date(2025, 5, 12)} onChange={noop} />);
    fireEvent.click(screen.getByRole('combobox'));
    vi.useRealTimers();
    const resolve = createResolver('Calendar');
    const day = (extra: string) => get(`.superui-datepicker__day${extra}`);
    const outline = (extra: string) => resolve(day(extra), 'border-color', [], '::after').toLowerCase();
    expect(resolve(day('--selected'), 'background-color', [], '::after').toLowerCase()).toBe('highlight');
    expect(resolve(day('--selected'), 'color').toLowerCase()).toBe('highlighttext');
    expect(outline(':not(.superui-datepicker__day--selected, .superui-datepicker__day--today)')).toBe('canvas');
    expect(outline('--today')).toBe('var(--datepicker-cell-border-today)');
  });

  it('shows the chosen country, and the one that the arrow keys are on', () => {
    render(<PhoneInput />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.change(screen.getByRole('combobox', { hidden: true }), { target: { value: 'united' } });
    const resolve = createResolver('PhoneInput');
    const chosenRow = get('.superui-phone-input__country--selected');
    for (const [property, value] of Object.entries({ ...chosen, 'background-image': 'none' })) {
      expect(resolve(chosenRow, property, ['hover']).toLowerCase(), property).toBe(value);
    }
    expect(resolve(chosenRow.children[1], 'color')).toBe('inherit');
    expect(resolve(get('.superui-phone-input__country--active'), 'outline').toLowerCase()).toContain('currentcolor');

    fireEvent.change(screen.getByRole('combobox', { hidden: true }), { target: { value: 'united states' } });
    expectRing('PhoneInput', '.superui-phone-input__country--selected');
  });

  it('shows the chosen time zone', () => {
    render(<TimezonePicker aria-label="A" value="America/New_York" />);
    fireEvent.click(screen.getByRole('combobox'));
    const resolve = createResolver('TimezonePicker');
    const option = get('.superui-timezone-picker__option--selected');
    for (const [property, value] of Object.entries(chosen)) {
      expect(resolve(option, property).toLowerCase(), property).toBe(value);
    }
    expect(resolve(get('.superui-timezone-picker__option--selected .superui-timezone-picker__offset'), 'color')).toBe('inherit');
  });

  it('gives a button that is part of a field one frame only', () => {
    render(
      <>
        <PhoneInput />
        <PhoneInput disabled />
        <Stepper value={1} min={1} onChange={noop} />
      </>
    );
    const [country, disabledCountry, minus, plus] = screen.getAllByRole('button');
    for (const [folder, button] of [['PhoneInput', country], ['PhoneInput', disabledCountry], ['Stepper', minus], ['Stepper', plus]] as const) {
      expect(createResolver(folder)(button, 'outline'), folder).toBe('none');
    }
    for (const [folder, button] of [['PhoneInput', country], ['Stepper', plus]] as const) {
      expect(createResolver(folder)(button, 'outline', ['focus-visible']), folder).toContain('--color-border-focus');
    }
    fireEvent.click(country);
    expect(createResolver('PhoneInput')(country, 'outline')).toContain('--border-width-strong');
  });

  it('gives a Dialog, a Modal and a Tooltip an edge', async () => {
    const line = 'var(--border-width-default) solid canvastext';
    const dialog = render(<Dialog isOpen onClose={noop} onConfirm={noop} title="A" />);
    expect(createResolver('Dialog')(get('.superui-dialog'), 'outline').toLowerCase()).toBe(line);
    dialog.unmount();
    const modal = render(<Modal isOpen onClose={noop}>A</Modal>);
    expect(createResolver('Modal')(get('.superui-modal'), 'outline', ['focus']).toLowerCase()).toBe(line);
    expect(createResolver('Modal')(get('.superui-modal'), 'outline', ['focus', 'focus-visible'])).toContain('--color-border-focus');
    modal.unmount();
    render(<Tooltip content="A" delay={0}><button>B</button></Tooltip>);
    fireEvent.focus(screen.getByRole('button'));
    expect(createResolver('Tooltip')((await screen.findByRole('tooltip')), 'outline').toLowerCase()).toBe(line);
  });

  it.each([
    ['Banner', 'banner', <Banner>A</Banner>],
    ['SystemBanner', 'system-banner', <SystemBanner>A</SystemBanner>],
    ['Toast', 'toast', <Toast title="A" onClose={noop} />],
    ['Snackbar', 'snackbar', <Snackbar message="A" onClose={noop} />],
    ['Drawer', 'drawer', <Drawer isOpen onClose={noop} aria-label="A" />],
    ['Sheet', 'sheet', <Sheet isOpen onClose={noop} title="A" />],
  ])('gives a %s an edge that moves nothing', (folder, name, element) => {
    render(element);
    const panel = get(`.superui-${name}`);
    const resolve = createResolver(folder);
    expect(resolve(panel, 'outline').toLowerCase()).toBe('var(--border-width-default) solid canvastext');
    expect(resolve(panel, 'outline-offset')).toBe('calc(-1 * var(--border-width-default))');
    /* Only in high contrast mode. */
    const normal = createStyleResolver([`${folder}/${folder}.css`], { queries: { '(width >= 600px)': true } });
    expect(['', 'none']).toContain(normal(panel, 'outline'));
  });
});
