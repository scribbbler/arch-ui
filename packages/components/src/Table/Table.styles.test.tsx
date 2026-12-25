import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Table, Tbody, Td, Tfoot, Th, Thead, Tr } from './Table';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Table/Table.css']);

const renderTable = (footer = false) =>
  render(
    <Table caption="Sales">
      <Thead><Tr><Th scope="col">Month</Th></Tr></Thead>
      <Tbody>
        <Tr><Td>May</Td></Tr>
        <Tr><Td>June</Td></Tr>
      </Tbody>
      {footer && <Tfoot><Tr><Td>Total</Td></Tr></Tfoot>}
    </Table>
  );

describe('Table styles', () => {
  it('clips its rows at the rounded corners', () => {
    renderTable();
    const wrapper = screen.getByRole('table').parentElement as Element;
    expect(resolveStyle(wrapper, 'overflow-x')).toBe('auto');
    expect(resolveStyle(wrapper, 'border-radius')).toBe('var(--table-radius)');
  });

  it('has no line under the last row, where the frame has one', () => {
    renderTable();
    expect(resolveStyle(screen.getByText('May'), 'border-block-end')).toContain('var(--table-divider)');
    expect(resolveStyle(screen.getByText('June'), 'border-block-end')).toBe('none');
  });

  it('counts the footer as the last row', () => {
    renderTable(true);
    expect(resolveStyle(screen.getByText('June'), 'border-block-end')).toContain('var(--table-divider)');
    expect(resolveStyle(screen.getByText('Total'), 'border-block-end')).toBe('none');
  });

  it('puts a see-through layer over the row under the pointer', () => {
    renderTable();
    const row = screen.getByText('May').parentElement as Element;
    expect(resolveStyle(row, 'background-image', ['hover'])).toContain('var(--table-row-layer-hover)');
  });
});
