import React, { StrictMode, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { FormControl, FormErrorMessage, FormLabel } from '../FormControl';
import { Combobox, type ComboboxOption, type ComboboxProps } from '.';

const clays: ComboboxOption[] = [
  { id: 'stoneware', label: 'Stoneware', group: 'High fire' },
  { id: 'terracotta', label: 'Terracotta', group: 'Low fire', description: 'Red and warm' },
  { id: 'porcelain', label: 'Porcelain', group: 'High fire', media: <svg data-testid="dot" /> },
  { id: 'raku', label: 'Raku', group: 'Low fire', disabled: true },
  { id: 'sao', label: 'São Paulo red' },
];
const many = Array.from({ length: 3000 }, (_, i) => ({ id: `g${i}`, label: `Glaze ${i + 1}` }));

const setup = (props: Partial<ComboboxProps> = {}) => {
  const onChange = vi.fn();
  const view = render(
    <Combobox aria-label="Clay" options={clays} onChange={onChange} {...props} />
  );
  return { ...view, onChange, input: screen.getByRole('combobox') as HTMLInputElement };
};
const names = () => screen.queryAllByRole('option').map((option) => option.textContent);
const activeName = (input: HTMLElement) =>
  document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent;

afterEach(() => {
  vi.useRealTimers();
  document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
});

describe('Combobox — on its own', () => {
  it('keeps the text and the choice, and shows the choice while it has focus', async () => {
    const { input, onChange } = setup();
    await userEvent.type(input, 'porc');
    expect(input).toHaveValue('porc');
    expect(names()).toEqual(['Porcelain']);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('porcelain');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Porcelain');
  });

  it('starts a new search when people type behind the choice', async () => {
    const { input } = setup({ defaultValue: 'porcelain' });
    await userEvent.tab();
    await userEvent.type(input, 'terra', { skipClick: true });
    expect(input).toHaveValue('terra');
    expect(names()).toEqual(['Terracotta Red and warm']);
  });

  it('shows the choice as a hint while the list is open', async () => {
    const { input } = setup({ defaultValue: 'porcelain' });
    await userEvent.click(input);
    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('placeholder', 'Porcelain');
  });

  it('does nothing when people press a disabled option', async () => {
    const { input, onChange } = setup();
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: 'Raku' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveFocus();
    expect(input).toHaveValue('');
    expect(names()).toContain('Raku');
  });

  it('forgets a search that led to nothing when people leave', async () => {
    const { input } = setup();
    await userEvent.type(input, 'xyz');
    expect(screen.getByText('No options')).toBeInTheDocument();
    await userEvent.tab();
    expect(input).toHaveValue('');
  });

  it('is emptied by an app that sets the value to undefined', () => {
    const { rerender, input } = setup({ value: 'porcelain' });
    expect(input).toHaveValue('Porcelain');
    rerender(<Combobox aria-label="Clay" options={clays} />);
    expect(input).toHaveValue('');
  });

  it('sends its choices in a form', () => {
    const { container } = render(
      <form><Combobox options={clays} multi name="clay" defaultValue={['raku', 'sao']} /></form>
    );
    const data = new FormData(container.querySelector('form') as HTMLFormElement);
    expect(data.getAll('clay')).toEqual(['raku', 'sao']);
  });
});

describe('Combobox — options', () => {
  it('puts groups together, and follows that order with the keys', async () => {
    const { input } = setup();
    await userEvent.click(input);
    const high = screen.getByRole('group', { name: 'High fire' });
    expect(within(high).getAllByRole('option')).toHaveLength(2);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(activeName(input)).toBe('Porcelain');
    await userEvent.keyboard('{ArrowDown}');
    expect(activeName(input)).toBe('Terracotta Red and warm');
    await userEvent.keyboard('{ArrowDown}');
    expect(activeName(input)).toBe('São Paulo red');
  });

  it('finds letters without their accents', async () => {
    const { input } = setup();
    await userEvent.type(input, 'sao');
    expect(names()).toEqual(['São Paulo red']);
  });

  it('starts the arrow keys at the choice', async () => {
    const { input } = setup({ defaultValue: 'porcelain' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(activeName(input)).toBe('Terracotta Red and warm');
  });

  it('adds a long list bit by bit, and says how long it is', async () => {
    const { input } = setup({ options: many });
    await userEvent.click(input);
    expect(screen.getAllByRole('option')).toHaveLength(100);
    expect(screen.getAllByRole('option')[4]).toHaveAttribute('aria-setsize', '3000');
    expect(screen.getAllByRole('option')[4]).toHaveAttribute('aria-posinset', '5');
    fireEvent.scroll(screen.getByRole('listbox'));
    expect(screen.getAllByRole('option')).toHaveLength(200);
    for (let i = 0; i < 22; i++) fireEvent.keyDown(input, { key: 'PageDown' });
    expect(activeName(input)).toBe('Glaze 211');
  });

  it('opens a long list at the choice', async () => {
    const { input } = setup({ options: many, defaultValue: 'g1499' });
    await userEvent.click(input);
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Glaze 1500');
  });

  it('leaves the server to search, and remembers what was chosen', async () => {
    const onInputChange = vi.fn();
    const props = { 'aria-label': 'Clay', multi: true, filterOptions: false, onInputChange };
    const { rerender } = render(<Combobox {...props} options={[{ id: 'a', label: 'Ash' }]} />);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'tree');
    expect(onInputChange).toHaveBeenLastCalledWith('tree');
    expect(names()).toEqual(['Ash']);
    await userEvent.click(screen.getByRole('option', { name: 'Ash' }));
    rerender(<Combobox {...props} options={[{ id: 'b', label: 'Birch' }]} />);
    expect(screen.getByRole('button', { name: 'Remove Ash' })).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription('Chosen: Ash');
  });

  it('says that options are loading, or could not be loaded', async () => {
    const { input, rerender } = setup({ options: [], loading: true });
    await userEvent.click(input);
    expect(within(screen.getByRole('listbox')).getByText('Loading')).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription('Loading');
    rerender(<Combobox aria-label="Clay" options={[]} loadError="We can't reach the studio." />);
    expect(screen.getByText("We can't reach the studio.")).toBeInTheDocument();
    expect(screen.queryByText('No options')).not.toBeInTheDocument();
  });

  it('says how many options are left, after a pause', () => {
    vi.useFakeTimers();
    const { input } = setup();
    fireEvent.change(input, { target: { value: 'p' } });
    fireEvent.change(input, { target: { value: 'po' } });
    act(() => vi.advanceTimersByTime(1000));
    const lines = document.querySelectorAll('.superui-announcer > div');
    expect(Array.from(lines, (line) => line.textContent)).toEqual(['1 option']);
  });
});

describe('Combobox — something new', () => {
  it('keeps the text as the value', async () => {
    const { input, onChange } = setup({ creatable: true });
    await userEvent.type(input, ' Paper clay ');
    expect(screen.getByRole('option', { name: 'Create “Paper clay”' })).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('Paper clay');
    expect(input).toHaveValue('Paper clay');
  });

  it('keeps it when people leave, once', async () => {
    const { input, onChange } = setup({ creatable: true, multi: true });
    await userEvent.type(input, 'Bone china');
    await userEvent.tab();
    expect(onChange.mock.calls).toEqual([[['Bone china']]]);
    expect(input).toHaveValue('');
    await userEvent.type(input, 'Bone china{Enter}');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('takes the option when it is there already', async () => {
    const { input, onChange } = setup({ creatable: true, onCreate: vi.fn() });
    await userEvent.type(input, 'stoneware{Enter}');
    expect(onChange).toHaveBeenCalledWith('stoneware');
  });

  it('lets the app add it', async () => {
    const onCreate = vi.fn();
    const { input, onChange } = setup({ creatable: true, onCreate });
    await userEvent.type(input, 'Paper clay');
    await userEvent.click(screen.getByRole('option', { name: 'Create “Paper clay”' }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith('Paper clay');
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Combobox — keys and clicks', () => {
  it('closes with Escape, then empties the search, then leaves the key alone', async () => {
    const onKeyDown = vi.fn();
    render(<div onKeyDown={onKeyDown}><Combobox aria-label="Clay" options={clays} /></div>);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'p');
    onKeyDown.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveValue('p');
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveValue('');
    expect(onKeyDown).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onKeyDown).toHaveBeenCalledOnce();
  });

  it('clears with Backspace, or with the button', async () => {
    const { input, onChange } = setup({ defaultValue: 'sao' });
    await userEvent.tab();
    await userEvent.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith('');
    await userEvent.type(input, 'terra{ArrowDown}{Enter}');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Clear selection' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('jumps to a letter without a search field', async () => {
    const { input, onChange } = setup({ searchable: false });
    expect(input).toHaveAttribute('aria-autocomplete', 'none');
    expect(input).toHaveAttribute('aria-readonly', 'false');
    await userEvent.tab();
    await userEvent.keyboard('te');
    expect(activeName(input)).toBe('Terracotta Red and warm');
    await userEvent.keyboard('{End}');
    expect(activeName(input)).toBe('São Paulo red');
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('sao');
  });

  it('keeps the list closed when a choice is removed', async () => {
    const { onChange } = setup({ multi: true, defaultValue: ['sao', 'raku'] });
    await userEvent.click(screen.getByRole('button', { name: 'Remove Raku' }));
    expect(onChange).toHaveBeenCalledWith(['sao']);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('stays on the same option when the search is emptied after a choice', async () => {
    const { input } = setup({ multi: true });
    await userEvent.type(input, 'terra{ArrowDown}{Enter}');
    expect(names()).toHaveLength(5);
    expect(activeName(input)).toBe('Terracotta Red and warm');
  });

  it('can be read but not changed when read-only', async () => {
    const { input, onChange } = setup({ multi: true, readOnly: true, defaultValue: ['sao'] });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}{Backspace}a');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('readonly');
  });
});

describe('Combobox — around it', () => {
  function Field(props: Partial<ComboboxProps>) {
    const [value, setValue] = useState<string | string[]>(['porcelain']);
    return (
      <FormControl id="clay" required invalid>
        <FormLabel>Clay</FormLabel>
        <Combobox options={clays} multi value={value} onChange={setValue} {...props} />
        <FormErrorMessage>Choose two.</FormErrorMessage>
      </FormControl>
    );
  }

  it('takes its name, message and state from FormControl', async () => {
    const { container } = render(<StrictMode><Field /></StrictMode>);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('id', 'clay');
    expect(input).toHaveAccessibleName('Clay');
    expect(input).toHaveAccessibleDescription('Choose two. Chosen: Porcelain');
    expect(input).toBeRequired();
    expect(input).toBeInvalid();
    await userEvent.click(input);
    expect(screen.getByRole('listbox', { name: 'Clay' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('passes axe with an empty list', async () => {
    const { input } = setup();
    await userEvent.type(input, 'xyz');
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('renders on a server', () => {
    expect(renderToString(<Field />)).toContain('Porcelain');
  });
});
