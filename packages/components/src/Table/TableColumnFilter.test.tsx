import React, { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Table, TableColumnFilter, Tbody, Td, Th, Thead, Tr, type TableColumnFilterProps } from '.';

const many = ['Accounts', 'Billing', 'Café', 'Finance', 'Legal', 'Marketing', 'Product', 'Research', 'Support'];

const renderFilter = (props: Partial<TableColumnFilterProps> = {}, th: Partial<React.ComponentProps<typeof Th>> = {}) =>
  render(
    <Table caption="Projects">
      <Thead>
        <Tr>
          <Th scope="col" {...th} action={<TableColumnFilter column="Team" options={['Design', { value: 's', label: 'Sales' }]} {...props} />}>
            Team
          </Th>
        </Tr>
      </Thead>
      <Tbody><Tr><Td>Design</Td></Tr></Tbody>
    </Table>
  );
const button = () => screen.getByRole('button', { name: /^Filter by Team/ });
const names = () => screen.queryAllByRole('checkbox').map((box) => box.closest('label')?.textContent);

describe('TableColumnFilter', () => {
  it('opens a list, and reports every choice at once', async () => {
    const onChange = vi.fn();
    renderFilter({ onChange });
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button());
    const dialog = screen.getByRole('dialog', { name: 'Filter by Team' });
    expect(within(dialog).getByRole('group', { name: 'Filter by Team' })).toBeInTheDocument();
    expect(names()).toEqual(['Design', 'Sales']);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Sales' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Design' }));
    expect(onChange.mock.calls).toEqual([[['s']], [['s', 'Design']]]);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Sales' }));
    expect(onChange).toHaveBeenLastCalledWith(['Design']);
  });

  it.each([[[]], [['Design']]])('has an icon of 16px with %j chosen', (defaultValue) => {
    const resolve = createStyleResolver(['Table/TableColumnFilter.css', 'Button/Button.css']);
    renderFilter({ defaultValue });
    expect(resolve(button().querySelector('svg') as Element, 'inline-size')).toBe('var(--size-icon-small)');
  });

  it('says and shows how many are chosen', async () => {
    renderFilter({ defaultValue: ['Design', 's'] });
    expect(button()).toHaveAccessibleName('Filter by Team, 2 chosen');
    expect(button()).toHaveTextContent('2');
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(button()).toHaveAccessibleName('Filter by Team');
  });

  it('scrolls only when there are more than eight choices', async () => {
    renderFilter({ options: many.slice(0, 8) });
    await userEvent.click(button());
    expect(screen.getByRole('group')).not.toHaveClass('superui-table-filter__list--long');
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    renderFilter({ options: many, column: 'Group' });
    await userEvent.click(screen.getByRole('button', { name: 'Filter by Group' }));
    expect(screen.getByRole('group')).toHaveClass('superui-table-filter__list--long');
  });

  it('can be controlled', async () => {
    const onChange = vi.fn();
    renderFilter({ value: ['Design'], onChange });
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('checkbox', { name: 'Design' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(screen.getByRole('checkbox', { name: 'Design' })).toBeChecked();
  });

  it('works with the keyboard, and gives focus back', async () => {
    renderFilter();
    await userEvent.tab();
    expect(button()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Design' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('checkbox', { name: 'Design' })).toBeChecked();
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
    await userEvent.click(screen.getByRole('checkbox', { name: 'Design' }));
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onSort).not.toHaveBeenCalled();
  });

  it('takes other words, a ref, a class and your own onClick', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    renderFilter({ ref, className: 'mine', onClick, labels: { button: (column) => `Filter by ${column} please` } } as Partial<TableColumnFilterProps>);
    expect(ref.current).toHaveAccessibleName('Filter by Team please');
    expect(ref.current).toHaveClass('superui-table-filter', 'mine');
    await userEvent.click(button());
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no accessibility problems, closed and open', async () => {
    const { baseElement } = renderFilter({ options: many, defaultValue: ['Research'] });
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    await userEvent.click(button());
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('renders on a server', () => {
    expect(renderToString(<TableColumnFilter column="Team" options={many} />)).toContain('Filter by Team');
  });

  it('does not make the header taller', () => {
    renderFilter();
    const resolve = createStyleResolver(['Button/Button.css', 'Table/TableColumnFilter.css']);
    expect(resolve(button(), 'margin-block')).toContain('-1 * var(--spacing-component-xsmall)');
  });
});
