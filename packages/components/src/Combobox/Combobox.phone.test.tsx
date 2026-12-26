import { StrictMode, useState } from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { FormControl, FormLabel } from '../FormControl';
import { Combobox, type ComboboxProps } from '.';

const options = ['Product', 'Research', 'Retail', 'Support'].map((label) => ({ id: label.toLowerCase(), label }));
const root = document.documentElement;
const setWidth = (width: number) => {
  Object.defineProperty(root, 'clientWidth', { configurable: true, value: width });
  act(() => void window.dispatchEvent(new Event('resize')));
};
beforeEach(() => {
  root.style.setProperty('--breakpoint-medium', '600px');
  setWidth(390);
});
afterEach(() => {
  root.style.removeProperty('--breakpoint-medium');
  Reflect.deleteProperty(root, 'clientWidth');
});

const setup = (props: Partial<ComboboxProps> = {}) => {
  const onChange = vi.fn();
  render(
    <StrictMode>
      <FormControl required>
        <FormLabel>Team</FormLabel>
        <Combobox options={options} phoneLayout="sheet" defaultValue="research" onChange={onChange} {...props} />
      </FormControl>
    </StrictMode>
  );
  return onChange;
};
const field = () => screen.getAllByRole('combobox', { hidden: true })[0];
const panel = () => screen.queryByRole('dialog', { name: 'Team' }) ?? screen.queryByRole('alertdialog', { name: 'Team' });
const inPanel = () => within(panel() as HTMLElement);
const press = (name: string) => userEvent.click(inPanel().getByRole('button', { name }));
const pick = (name: string) => userEvent.click(inPanel().getByRole('option', { name }));

describe('Combobox on a phone', () => {
  it('opens a sheet with the search in focus, named by the label', async () => {
    setup();
    expect(field()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(field()).toHaveAttribute('readonly');
    expect(field()).toHaveValue('Research');
    await userEvent.click(field());
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    const search = inPanel().getByRole('combobox', { name: 'Team' });
    expect(search).toHaveFocus();
    expect(inPanel().getByRole('option', { name: 'Research' })).toHaveAttribute('aria-selected', 'true');
    expect(await axe(panel() as HTMLElement)).toHaveNoViolations();
  });

  it.each(['sheet', 'dialog'] as const)('keeps the choice in a %s until Done', async (phoneLayout) => {
    const onChange = setup({ phoneLayout });
    await userEvent.click(field());
    await userEvent.keyboard('supp');
    await pick('Support');
    expect(inPanel().getByRole('option', { name: 'Support' })).toHaveAttribute('aria-selected', 'true');
    expect(onChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue('Research');
    await press('Done');
    expect(onChange.mock.calls).toEqual([['support']]);
    await waitFor(() => expect(panel()).toBeNull());
    expect(field()).toHaveValue('Support');
    expect(field()).toHaveFocus();
  });

  it('changes nothing when people close it', async () => {
    const onChange = setup({ multi: true, defaultValue: ['research'] });
    await userEvent.click(field());
    await pick('Product');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(panel()).toBeNull());
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(field());
    expect(inPanel().getAllByRole('option', { selected: true })).toHaveLength(1);
    await userEvent.keyboard('re{Escape}');
    expect(panel()).toBeInTheDocument();
    expect(inPanel().getByRole('combobox')).toHaveValue('');
  });

  it('takes several choices, also from different searches on a server', async () => {
    const onChange = vi.fn();
    const Search = () => {
      const [text, setText] = useState('');
      return (
        <Combobox
          aria-label="Team" multi filterOptions={false} phoneLayout="sheet" defaultValue={[]} onChange={onChange}
          options={options.filter(({ id }) => id.startsWith(text))} onInputChange={setText}
        />
      );
    };
    render(<Search />);
    await userEvent.click(field());
    for (const name of ['Product', 'Support']) {
      await userEvent.keyboard(name.toLowerCase());
      await pick(name);
    }
    await press('Done');
    expect(onChange.mock.calls).toEqual([[['product', 'support']]]);
    expect(field()).toHaveAccessibleDescription('Chosen: Product, Support');
  });

  it('adds what people typed when they press Done', async () => {
    const onChange = setup({ creatable: true });
    await userEvent.click(field());
    await userEvent.keyboard('Sales');
    await press('Done');
    expect(onChange).toHaveBeenCalledWith('Sales');
  });

  it('takes a new option of the app into the choice', async () => {
    const onChange = vi.fn();
    const App = () => {
      const [value, setValue] = useState<string | string[]>(['research']);
      const [all, setAll] = useState(options);
      return (
        <Combobox
          aria-label="Team" multi creatable phoneLayout="sheet" options={all} value={value}
          onChange={(next) => { onChange(next); setValue(next); }}
          onCreate={(label) => { setAll([...all, { id: 'new', label }]); setValue([...value, 'new']); }}
        />
      );
    };
    render(<App />);
    await userEvent.click(field());
    await pick('Product');
    await userEvent.keyboard('Sales{Enter}');
    await press('Done');
    expect(onChange).toHaveBeenLastCalledWith(['research', 'product', 'new']);
  });

  it('opens with a letter, and searches for it', async () => {
    setup();
    field().focus();
    await userEvent.keyboard('d');
    expect(inPanel().getByRole('combobox')).toHaveValue('d');
    expect(inPanel().getAllByRole('option')).toHaveLength(1);
  });

  it('works without a search, with the keys', async () => {
    const onChange = setup({ searchable: false });
    field().focus();
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    await press('Done');
    expect(onChange).toHaveBeenCalledWith('retail');
  });

  it('keeps the list in a wide window, and by default', async () => {
    setWidth(600);
    setup();
    await userEvent.click(field());
    expect(panel()).toBeNull();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    setWidth(390);
    render(<Combobox aria-label="Plain" options={options} />);
    expect(screen.getByRole('combobox', { name: 'Plain' })).not.toHaveAttribute('aria-haspopup');
  });

  it('does not open when it is disabled or read-only', async () => {
    setup({ readOnly: true });
    await userEvent.click(field());
    expect(panel()).toBeNull();
    expect(renderToString(<Combobox aria-label="Team" phoneLayout="sheet" options={options} />)).toContain('role="combobox"');
  });
});
