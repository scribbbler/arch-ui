import { createRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Dialog } from '../Dialog';
import { FormControl, FormHelperText, FormLabel } from '../FormControl';
import { SearchField } from '.';

const field = () => screen.getByRole('searchbox');

describe('SearchField', () => {
  it('is a named search that people can jump to', async () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(<SearchField ref={ref} className="mine" aria-label="Search classes" />);
    expect(screen.getByRole('search', { name: 'Search classes' })).toHaveClass('mine');
    expect(screen.getByRole('searchbox', { name: 'Search classes' })).toBe(ref.current);
    expect(field()).toHaveAttribute('placeholder', 'Search classes');
    expect(field()).toHaveAttribute('enterkeyhint', 'search');
    expect(container.querySelector('svg')?.closest('[aria-hidden="true"]')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is called Search without a name, in your words', () => {
    render(<SearchField isLandmark={false} labels={{ search: 'Suchen' }} />);
    expect(screen.queryByRole('search')).toBeNull();
    expect(screen.getByRole('searchbox', { name: 'Suchen' })).toHaveAttribute('placeholder', 'Suchen');
  });

  it('takes the name, messages and states of a FormControl', async () => {
    const { container } = render(
      <FormControl disabled>
        <FormLabel>Find a file</FormLabel>
        <SearchField />
        <FormHelperText>By name or color</FormHelperText>
      </FormControl>
    );
    expect(screen.getByRole('searchbox', { name: 'Find a file' })).toBeDisabled();
    expect(field()).toHaveAccessibleDescription('By name or color');
    expect(screen.getByRole('search', { name: 'Find a file' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('searches with Enter, and when it becomes empty', async () => {
    const onSearch = vi.fn();
    render(<SearchField onSearch={onSearch} />);
    await userEvent.type(field(), ' report {Enter}');
    expect(onSearch.mock.calls).toEqual([['report']]);
    await userEvent.click(screen.getByRole('button', { name: 'Clear the search' }));
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(onSearch.mock.calls).toEqual([['report'], ['']]);
  });

  it('leaves Enter alone while someone composes a character', () => {
    const onSearch = vi.fn();
    render(<SearchField onSearch={onSearch} defaultValue="陶" />);
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('empties with Escape, and only then lets a dialog close', async () => {
    const onClose = vi.fn();
    const App = () => {
      const [text, setText] = useState('report');
      return (
        <Dialog isOpen title="Files" onClose={onClose} onConfirm={vi.fn()} initialFocus="first">
          <SearchField value={text} onChange={(event) => setText(event.target.value)} />
        </Dialog>
      );
    };
    render(<App />);
    field().focus();
    await userEvent.keyboard('{Escape}');
    expect(field()).toHaveValue('');
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('keeps its text when it is read-only, and lets the app stop a key', async () => {
    const onSearch = vi.fn();
    const { rerender } = render(<SearchField readOnly defaultValue="report" onSearch={onSearch} />);
    field().focus();
    await userEvent.keyboard('{Escape}{Enter}');
    expect(field()).toHaveValue('report');
    rerender(<SearchField defaultValue="report" onSearch={onSearch} onKeyDown={(event) => event.preventDefault()} />);
    await userEvent.keyboard('{Enter}');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('says that results are on their way', () => {
    render(<SearchField loading aria-label="Search classes" />);
    expect(field()).toHaveAccessibleDescription('Searching');
  });

  it('renders on a server', () => {
    expect(renderToString(<SearchField />)).toContain('role="search"');
  });
});
