import React, { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Table, TableColumnFilter, Tbody, Td, Th, Thead, Tr, type TableColumnFilterProps } from '.';

const many = ['Ball clay', 'Bone china', 'Café', 'Fire clay', 'Kaolin', 'Paper clay', 'Porcelain', 'Raku', 'Stoneware'];

const renderFilter = (props: Partial<TableColumnFilterProps> = {}, th: Partial<React.ComponentProps<typeof Th>> = {}) =>
  render(
    <Table caption="Firings">
      <Thead>
        <Tr>
          <Th scope="col" {...th} action={<TableColumnFilter column="Kiln" options={['Large', { value: 's', label: 'Small' }]} {...props} />}>
            Kiln
          </Th>
        </Tr>
      </Thead>
      <Tbody><Tr><Td>Large</Td></Tr></Tbody>
    </Table>
  );
const button = () => screen.getByRole('button', { name: /^Filter by Kiln/ });
const names = () => screen.queryAllByRole('checkbox').map((box) => box.closest('label')?.textContent);

describe('TableColumnFilter', () => {
  it('opens a list, and reports every choice at once', async () => {
    const onChange = vi.fn();
    renderFilter({ onChange });
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button());
    const dialog = screen.getByRole('dialog', { name: 'Filter by Kiln' });
    expect(within(dialog).getByRole('group', { name: 'Filter by Kiln' })).toBeInTheDocument();
    expect(names()).toEqual(['Large', 'Small']);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Small' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Large' }));
    expect(onChange.mock.calls).toEqual([[['s']], [['s', 'Large']]]);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Small' }));
    expect(onChange).toHaveBeenLastCalledWith(['Large']);
  });

  it('says and shows how many are chosen', async () => {
    renderFilter({ defaultValue: ['Large', 's'] });
    expect(button()).toHaveAccessibleName('Filter by Kiln, 2 chosen');
    expect(button()).toHaveTextContent('2');
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(button()).toHaveAccessibleName('Filter by Kiln');
  });

  it('scrolls only when there are more than eight choices', async () => {
    renderFilter({ options: many.slice(0, 8) });
    await userEvent.click(button());
    expect(screen.getByRole('group')).not.toHaveClass('superui-table-filter__list--long');
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    renderFilter({ options: many, column: 'Clay' });
    await userEvent.click(screen.getByRole('button', { name: 'Filter by Clay' }));
    expect(screen.getByRole('group')).toHaveClass('superui-table-filter__list--long');
  });

  it('can be controlled', async () => {
    const onChange = vi.fn();
    renderFilter({ value: ['Large'], onChange });
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('checkbox', { name: 'Large' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(screen.getByRole('checkbox', { name: 'Large' })).toBeChecked();
  });

  it('works with the keyboard, and gives focus back', async () => {
    renderFilter();
    await userEvent.tab();
    expect(button()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Large' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('checkbox', { name: 'Large' })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
  });

  it('finds a choice in a long list, without accents, and says when there is none', async () => {
    renderFilter({ options: many });
    await userEvent.click(button());
    const field = screen.getByRole('searchbox', { name: 'Find in this list' });
    expect(field).toHaveFocus();
    await userEvent.type(field, 'cafe');
    expect(names()).toEqual(['Café']);
    await userEvent.type(field, 'x');
    expect(names()).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('No matches');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(button());
    expect(names()).toHaveLength(9);
  });

  it('never sorts the column it is in', async () => {
    const onSort = vi.fn();
    renderFilter({}, { onSort });
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('checkbox', { name: 'Large' }));
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onSort).not.toHaveBeenCalled();
  });

  it('takes other words, a ref, a class and your own onClick', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    renderFilter({ ref, className: 'mine', onClick, labels: { button: (column) => `Filter by ${column} please` } } as Partial<TableColumnFilterProps>);
    expect(ref.current).toHaveAccessibleName('Filter by Kiln please');
    expect(ref.current).toHaveClass('superui-table-filter', 'mine');
    await userEvent.click(button());
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no accessibility problems, closed and open', async () => {
    const { baseElement } = renderFilter({ options: many, defaultValue: ['Raku'] });
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    await userEvent.click(button());
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('renders on a server', () => {
    expect(renderToString(<TableColumnFilter column="Kiln" options={many} />)).toContain('Filter by Kiln');
  });

  it('does not make the header taller', () => {
    renderFilter();
    const resolve = createStyleResolver(['Button/Button.css', 'Table/TableColumnFilter.css']);
    expect(resolve(button(), 'margin-block')).toContain('-1 * var(--spacing-component-xs)');
  });
});
