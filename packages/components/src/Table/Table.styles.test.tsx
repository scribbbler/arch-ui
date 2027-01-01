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

  it('has medium headings over a line as light as the others, and cells that share a line of text', () => {
    renderTable();
    const heading = screen.getByText('Month');
    expect(resolveStyle(heading, 'font-weight')).toBe('var(--table-header-weight)');
    expect(resolveStyle(heading, 'border-block-end-color')).not.toContain('strong');
    expect(resolveStyle(screen.getByText('May'), 'vertical-align')).toBe('baseline');
  });
});

describe('Table styles for lines and rows', () => {
  const renderRows = (props: Partial<React.ComponentProps<typeof Table>>) =>
    render(
      <Table caption="Sales" {...props}>
        <Tbody>
          <Tr><Td rowSpan={2}>Team 1</Td><Td>May</Td></Tr>
          <Tr isSelected isMarked><Td>June</Td></Tr>
        </Tbody>
      </Table>
    );
  const cell = (text: string) => screen.getByText(text);

  it('has no line under a cell that spans down to the last row', () => {
    renderRows({});
    expect(resolveStyle(cell('Team 1'), 'border-block-end')).toBe('none');
    expect(resolveStyle(cell('May'), 'border-block-end')).toContain('var(--table-divider)');
  });

  it('draws the line beside a cell that spans rows in every row', () => {
    renderRows({ lines: 'grid' });
    expect(resolveStyle(cell('Team 1'), 'border-inline-end')).toContain('var(--table-divider)');
    expect(resolveStyle(cell('May'), 'border-inline-start')).toContain('var(--table-divider)');
  });

  it('draws only the lines you ask for', () => {
    renderRows({ lines: 'vertical' });
    expect(resolveStyle(cell('May'), 'border-block-end')).toBe('none');
    expect(resolveStyle(cell('Team 1'), 'border-inline-end')).toContain('var(--table-divider)');
  });

  it('gives a selected row a fill, also when rows are striped', () => {
    renderRows({ striped: true });
    expect(resolveStyle(cell('June').parentElement as Element, 'background-color')).toBe('var(--table-row-selected)');
  });

  it('pins the header and first column over the rows, and nothing shows through', () => {
    render(
      <Table caption="Sales" isHeaderPinned isFirstColumnPinned maxHeight="200px" size="large">
        <Thead><Tr><Th scope="col">Month</Th></Tr></Thead>
        <Tbody><Tr><Td>May</Td></Tr></Tbody>
      </Table>
    );
    expect(resolveStyle(screen.getByRole('table'), 'border-collapse')).toBe('separate');
    expect(resolveStyle(cell('Month').closest('thead') as Element, 'position')).toBe('sticky');
    expect(resolveStyle(cell('Month'), 'background-color')).toBe('var(--color-background-default)');
    expect(resolveStyle(cell('May'), 'position')).toBe('sticky');
    expect(resolveStyle(cell('May'), 'padding-block')).toBe('var(--table-padding-y-large)');
  });

  it('keeps its size and lines out of a table inside a cell', () => {
    render(
      <Table caption="Teams" size="small" lines="grid">
        <Tbody><Tr><Td>
          <Table caption="Tasks"><Tbody><Tr><Td>Top</Td><Td>6 left</Td></Tr></Tbody></Table>
        </Td></Tr></Tbody>
      </Table>
    );
    expect(resolveStyle(cell('Top'), 'padding-block')).toBe('var(--table-padding-y-medium)');
    expect(resolveStyle(cell('Top'), 'border-inline-end')).toBe('');
  });
});

describe('Table on a panel of another color', () => {
  it('has no color of its own until it scrolls', () => {
    renderTable();
    const frame = screen.getByRole('table').parentElement as Element;
    expect(resolveStyle(frame, 'background')).toBe('');
    frame.setAttribute('tabindex', '0');
    expect(resolveStyle(frame, 'background')).toContain('--table-scroll-shadow');
  });
});
