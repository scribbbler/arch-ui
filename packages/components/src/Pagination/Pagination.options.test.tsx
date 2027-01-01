import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Pagination } from './Pagination';

describe('Pagination — picking from a list', () => {
  it('goes to a page from a list instead of numbers', async () => {
    const onChange = vi.fn();
    const { container } = render(<Pagination totalPages={20} currentPage={3} onChange={onChange} hasPagePicker />);
    expect(screen.queryByRole('button', { name: 'Go to page 3' })).not.toBeInTheDocument();
    expect(screen.getByText('of 20')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Page' }), '12');
    expect(onChange).toHaveBeenCalledWith(12);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('changes the number of rows', async () => {
    const onPageSizeChange = vi.fn();
    const { container } = render(
      <Pagination totalPages={4} currentPage={1} onChange={() => undefined} pageSizes={[10, 25]} pageSize={25} onPageSizeChange={onPageSizeChange} />
    );
    const rows = screen.getByRole('combobox', { name: 'Rows per page' });
    expect(rows).toHaveValue('25');
    await userEvent.selectOptions(rows, '10');
    expect(onPageSizeChange).toHaveBeenCalledWith(10);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('can be translated', () => {
    render(
      <Pagination totalPages={4} currentPage={1} onChange={() => undefined} hasPagePicker pageSizes={[10]} labels={{ page: 'Seite', ofPages: (count) => `von ${count}`, rowsPerPage: 'Zeilen' }} />
    );
    expect(screen.getByRole('combobox', { name: 'Seite' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Zeilen' })).toBeInTheDocument();
    expect(screen.getByText('von 4')).toBeInTheDocument();
  });
});
