import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Datepicker } from './Datepicker';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Datepicker — rendering', () => {
  it('renders without crashing', () => {
    const { container } = render(<Datepicker />);
    expect(container.querySelector('.superui-datepicker')).toBeInTheDocument();
  });

  it('renders an input element', () => {
    render(<Datepicker />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('shows placeholder text when no value is set', () => {
    render(<Datepicker placeholder="Pick a date" />);
    expect(screen.getByPlaceholderText('Pick a date')).toBeInTheDocument();
  });

  it('shows default placeholder "Select date"', () => {
    render(<Datepicker />);
    expect(screen.getByPlaceholderText('Select date')).toBeInTheDocument();
  });

  it('displays formatted date when value is provided', () => {
    const date = new Date(2025, 0, 15); // Jan 15, 2025
    render(<Datepicker value={date} />);
    expect(screen.getByRole('combobox')).toHaveValue('01/15/2025');
  });

  it('applies a custom className', () => {
    const { container } = render(<Datepicker className="custom" />);
    expect(container.querySelector('.superui-datepicker')).toHaveClass('custom');
  });

  it('forwards a ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Datepicker ref={ref} />);
    expect(ref.current).not.toBeNull();
  });
});

/* ─── Disabled ───────────────────────────────────────────────────────────────── */

describe('Datepicker — disabled', () => {
  it('disables the input when disabled is true', () => {
    render(<Datepicker disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('does not open the calendar when disabled', async () => {
    const user = userEvent.setup();
    render(<Datepicker disabled />);

    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

/* ─── Size variants ──────────────────────────────────────────────────────────── */

describe('Datepicker — sizes', () => {
  it('defaults to default size class', () => {
    const { container } = render(<Datepicker />);
    expect(container.querySelector('.superui-datepicker')).toHaveClass('superui-datepicker--default');
  });

  it('applies compact size class', () => {
    const { container } = render(<Datepicker size="compact" />);
    expect(container.querySelector('.superui-datepicker')).toHaveClass('superui-datepicker--compact');
  });

  it('applies large size class', () => {
    const { container } = render(<Datepicker size="large" />);
    expect(container.querySelector('.superui-datepicker')).toHaveClass('superui-datepicker--large');
  });
});

/* ─── Calendar popover ───────────────────────────────────────────────────────── */

describe('Datepicker — calendar', () => {
  it('does not show the calendar by default', () => {
    render(<Datepicker />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the calendar on input click', async () => {
    const user = userEvent.setup();
    render(<Datepicker />);

    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('has aria-haspopup="dialog" on the input', () => {
    render(<Datepicker />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('sets aria-expanded to false when calendar is closed', () => {
    render(<Datepicker />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('sets aria-expanded to true when calendar is open', async () => {
    const user = userEvent.setup();
    render(<Datepicker />);

    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  });
});

/* ─── Calendar grid ──────────────────────────────────────────────────────────── */

const june15 = new Date(2025, 5, 15); // A Sunday

/** A day of the month that shows. Its name is the full date, so this looks at its number. */
const getDay = (number: string) =>
  screen
    .getAllByRole('button')
    .find((day) => day.textContent === number && !day.className.includes('--outside')) as HTMLElement;

describe('Datepicker — calendar grid', () => {
  it('puts every date in the column of its weekday', async () => {
    render(<Datepicker aria-label="Date" value={june15} />);
    await userEvent.click(screen.getByRole('combobox'));

    const [headings, ...weeks] = within(screen.getByRole('grid')).getAllByRole('row');
    expect(within(headings).getAllByRole('columnheader')).toHaveLength(7);
    expect(weeks).toHaveLength(6);
    weeks.forEach((week) => expect(within(week).getAllByRole('gridcell')).toHaveLength(7));
    expect(within(weeks[2]).getAllByRole('gridcell')[0]).toHaveTextContent('15');
  });

  it('lays out the headings and each week in the same seven columns', async () => {
    render(<Datepicker aria-label="Date" value={june15} />);
    await userEvent.click(screen.getByRole('combobox'));
    const getStyle = createStyleResolver(['Calendar/Calendar.css', 'Datepicker/Datepicker.css']);

    const rows = within(screen.getByRole('grid')).getAllByRole('row');
    rows.forEach((row) => {
      expect(getStyle(row, 'display')).toBe('grid');
      expect(getStyle(row, 'grid-template-columns')).toMatch(/^repeat\(7, /);
    });
  });

  it('marks the chosen date on its cell', async () => {
    render(<Datepicker aria-label="Date" value={june15} />);
    await userEvent.click(screen.getByRole('combobox'));
    const selected = screen.getAllByRole('gridcell', { selected: true });
    expect(selected).toHaveLength(1);
    expect(selected[0]).toHaveTextContent('15');
  });

  it('passes axe in the calendar', async () => {
    render(<Datepicker aria-label="Date" value={june15} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });
});

/* ─── Keyboard ───────────────────────────────────────────────────────────────── */

describe('Datepicker — keyboard', () => {
  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])(
    'opens with "%s" and focuses the chosen date',
    async (key) => {
      const user = userEvent.setup();
      render(<Datepicker aria-label="Date" value={june15} />);
      await user.tab();
      await user.keyboard(key);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(getDay('15')).toHaveFocus();
    }
  );

  it.each([
    ['{ArrowRight}', '16', 'June 2025'],
    ['{ArrowLeft}', '14', 'June 2025'],
    ['{ArrowDown}', '22', 'June 2025'],
    ['{ArrowUp}', '8', 'June 2025'],
    ['{End}', '21', 'June 2025'],
    ['{End}{Home}', '15', 'June 2025'],
    ['{PageDown}', '15', 'July 2025'],
    ['{PageUp}', '15', 'May 2025'],
    ['{Shift>}{PageDown}{/Shift}', '15', 'June 2026'],
    ['{Shift>}{PageUp}{/Shift}', '15', 'June 2024'],
    ['{ArrowDown}{ArrowDown}{ArrowDown}', '6', 'July 2025'],
  ])('moves with %s to %s %s', async (keys, day, month) => {
    const user = userEvent.setup();
    render(<Datepicker aria-label="Date" value={june15} />);
    await user.tab();
    await user.keyboard(`{Enter}${keys}`);
    expect(getDay(day)).toHaveFocus();
    expect(screen.getByText(month)).toBeInTheDocument();
  });

  it('swaps the left and right arrows in right-to-left layouts', async () => {
    const user = userEvent.setup();
    render(<Datepicker aria-label="Date" value={june15} />);
    await user.tab();
    await user.keyboard('{Enter}');
    /* jsdom doesn't pass direction down from an ancestor. */
    screen.getByRole('grid').style.direction = 'rtl';
    await user.keyboard('{ArrowLeft}');
    expect(getDay('16')).toHaveFocus();
  });

  it('keeps the day within a shorter month', async () => {
    const user = userEvent.setup();
    render(<Datepicker aria-label="Date" value={new Date(2025, 0, 31)} />);
    await user.tab();
    await user.keyboard('{Enter}{PageDown}');
    expect(getDay('28')).toHaveFocus();
    expect(screen.getByText('February 2025')).toBeInTheDocument();
  });

  it('chooses a date with Enter, closes, and returns focus to the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Datepicker aria-label="Date" value={june15} onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowRight}{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2025, 5, 16));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('closes with Escape, returns focus, and leaves a surrounding dialog open', async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(
      <div onKeyDown={onKeyDown}>
        <Datepicker aria-label="Date" />
      </div>
    );
    await user.tab();
    await user.keyboard('{Enter}');
    onKeyDown.mockClear();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('has one tab stop in the grid, and closes on Tab', async () => {
    const user = userEvent.setup();
    render(<Datepicker aria-label="Date" value={june15} />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('grid').querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    /* A browser then moves on from the input. user.tab() can't, because it starts
       from the day, which is gone. */
    fireEvent.keyDown(getDay('15'), { key: 'Tab' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('stops at minDate and maxDate', async () => {
    const user = userEvent.setup();
    render(
      <Datepicker
        aria-label="Date"
        value={june15}
        minDate={new Date(2025, 5, 14)}
        maxDate={new Date(2025, 5, 17)}
      />
    );
    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}');
    expect(getDay('17')).toHaveFocus();
    await user.keyboard('{PageUp}');
    expect(getDay('14')).toHaveFocus();
  });
});

/* ─── Month buttons ──────────────────────────────────────────────────────────── */

describe('Datepicker — month buttons', () => {
  it('moves one month at a time across a year in strict mode', async () => {
    const user = userEvent.setup();
    render(
      <React.StrictMode>
        <Datepicker aria-label="Date" value={new Date(2025, 11, 31)} />
      </React.StrictMode>
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('button', { name: /next month/i }));
    expect(screen.getByText('January 2026')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /previous month/i }));
    expect(screen.getByText('December 2025')).toBeInTheDocument();
  });

  it('opens on the month of a value that changed', async () => {
    const { rerender } = render(<Datepicker aria-label="Date" value={june15} />);
    rerender(<Datepicker aria-label="Date" value={new Date(2024, 1, 29)} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByText('February 2024')).toBeInTheDocument();
  });
});
