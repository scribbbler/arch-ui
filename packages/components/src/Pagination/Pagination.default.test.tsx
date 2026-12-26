import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Pagination } from './Pagination';

const current = () => document.querySelector('[aria-current="page"]')?.textContent;

describe('Pagination — keeps the page itself', () => {
  it('starts at defaultPage and goes on', () => {
    const onChange = vi.fn();
    render(<Pagination totalPages={5} defaultPage={2} onChange={onChange} />);
    expect(current()).toBe('2');
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(current()).toBe('3');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('goes to the last page when there are fewer', () => {
    const { rerender } = render(<Pagination totalPages={5} defaultPage={5} />);
    rerender(<Pagination totalPages={2} />);
    expect(current()).toBe('2');
  });

  it('keeps the number of rows', () => {
    render(<Pagination totalPages={5} pageSizes={[10, 25]} defaultPageSize={25} />);
    const rows = screen.getByRole('combobox');
    expect(rows).toHaveValue('25');
    fireEvent.change(rows, { target: { value: '10' } });
    expect(rows).toHaveValue('10');
  });

  it('stays where the app says', () => {
    render(<Pagination totalPages={5} currentPage={2} />);
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(current()).toBe('2');
  });
});
