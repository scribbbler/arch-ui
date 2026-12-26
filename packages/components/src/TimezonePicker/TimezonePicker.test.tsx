import React from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimezonePicker } from './TimezonePicker';

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('TimezonePicker — smoke', () => {
  it('renders without crashing', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('TimezonePicker — rendering', () => {
  it('renders an input element', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox').tagName).toBe('INPUT');
  });

  it('shows the default placeholder when no value', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByPlaceholderText('Search timezone...')).toBeInTheDocument();
  });

  it('shows the selected timezone label when a value is set', () => {
    render(<TimezonePicker aria-label="Timezone" value="America/New_York" date={new Date('2025-01-15T12:00:00Z')} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveValue('Eastern Time (US) (UTC-05:00)');
  });

  it('applies a custom className', () => {
    const { container } = render(<TimezonePicker aria-label="Timezone" className="my-tz" />);
    expect(container.querySelector('.superui-timezone-picker')).toHaveClass('my-tz');
  });
});

/* ─── Disabled ──────────────────────────────────────────────────────────────── */

describe('TimezonePicker — disabled', () => {
  it('disables the input', () => {
    render(<TimezonePicker aria-label="Timezone" disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('does not open on focus when disabled', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Timezone" disabled />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('TimezonePicker — a11y', () => {
  it('has role="combobox"', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('has aria-haspopup="listbox"', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('has aria-expanded=false when closed', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('has aria-autocomplete="list"', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-autocomplete', 'list');
  });
});

/* ─── Size classes ──────────────────────────────────────────────────────────── */

describe('TimezonePicker — sizes', () => {
  const sizes = ['compact', 'default', 'large'] as const;

  sizes.forEach((size) => {
    it(`applies the "${size}" size class`, () => {
      const { container } = render(<TimezonePicker aria-label="Timezone" size={size} />);
      expect(container.querySelector('.superui-timezone-picker')).toHaveClass(
        `superui-timezone-picker--${size}`,
      );
    });
  });
});

/* ─── Keyboard ───────────────────────────────────────────────────────────────── */

describe('TimezonePicker — keyboard', () => {
  const getActiveOption = () => {
    const id = screen.getByRole('combobox').getAttribute('aria-activedescendant');
    return id ? document.getElementById(id) : null;
  };

  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])(
    'opens again with "%s" on the chosen option',
    async (key) => {
      const user = userEvent.setup();
      render(<TimezonePicker aria-label="Timezone" value="America/New_York" />);
      await user.tab();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      await user.keyboard(key);
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(getActiveOption()).toHaveTextContent('Eastern Time (US)');
    }
  );

  it('filters, moves, and chooses while focus stays in the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimezonePicker aria-label="Timezone" onChange={onChange} />);
    await user.tab();
    await user.keyboard('(US){ArrowDown}{ArrowDown}');
    expect(getActiveOption()).toHaveTextContent('Mountain Time (US)');
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('America/Denver');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('searches for only the typed text after the list has closed', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Timezone" value="America/New_York" />);
    await user.tab();
    await user.keyboard('{Escape}hawaii');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('closes when Tab moves focus on', async () => {
    const user = userEvent.setup();
    render(
      <>
        <TimezonePicker aria-label="Timezone" />
        <button type="button">Next field</button>
      </>
    );
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Next field' })).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

/* ─── Offsets ────────────────────────────────────────────────────────────────── */

describe('TimezonePicker — offsets', () => {
  /* Every date is fixed, so the results never depend on today. */
  afterEach(() => vi.useRealTimers());

  const show = (value: string, date?: string) => {
    const { unmount } = render(
      <TimezonePicker aria-label="Timezone" value={value} date={date ? new Date(date) : undefined} />
    );
    const text = (screen.getByRole('combobox') as HTMLInputElement).value;
    unmount();
    return text.match(/UTC[+-][\d:]+(?=\)$)/)?.[0];
  };

  const january = '2025-01-15T12:00:00Z';
  const july = '2025-07-15T12:00:00Z';

  it.each([
    { place: 'north', id: 'America/New_York', inJanuary: 'UTC-05:00', inJuly: 'UTC-04:00' },
    { place: 'north', id: 'Europe/London', inJanuary: 'UTC+00:00', inJuly: 'UTC+01:00' },
    { place: 'north', id: 'Europe/Berlin', inJanuary: 'UTC+01:00', inJuly: 'UTC+02:00' },
    { place: 'south', id: 'Australia/Sydney', inJanuary: 'UTC+11:00', inJuly: 'UTC+10:00' },
    { place: 'south', id: 'Pacific/Auckland', inJanuary: 'UTC+13:00', inJuly: 'UTC+12:00' },
    { place: 'half an hour, with changes', id: 'America/St_Johns', inJanuary: 'UTC-03:30', inJuly: 'UTC-02:30' },
    { place: 'half an hour, no changes', id: 'Asia/Kolkata', inJanuary: 'UTC+05:30', inJuly: 'UTC+05:30' },
    { place: 'three quarters, no changes', id: 'Asia/Kathmandu', inJanuary: 'UTC+05:45', inJuly: 'UTC+05:45' },
    { place: 'no changes', id: 'Asia/Tokyo', inJanuary: 'UTC+09:00', inJuly: 'UTC+09:00' },
    { place: 'no changes', id: 'America/Caracas', inJanuary: 'UTC-04:00', inJuly: 'UTC-04:00' },
    { place: 'no changes', id: 'UTC', inJanuary: 'UTC+00:00', inJuly: 'UTC+00:00' },
  ])('shows $id ($place) as it is in January and in July', ({ id, inJanuary, inJuly }) => {
    expect(show(id, january)).toBe(inJanuary);
    expect(show(id, july)).toBe(inJuly);
  });

  it.each([
    { change: 'starts', id: 'America/New_York', at: '2025-03-09T07:00:00Z', before: 'UTC-05:00', after: 'UTC-04:00' },
    { change: 'ends', id: 'America/New_York', at: '2025-11-02T06:00:00Z', before: 'UTC-04:00', after: 'UTC-05:00' },
    { change: 'ends', id: 'Australia/Sydney', at: '2025-04-05T16:00:00Z', before: 'UTC+11:00', after: 'UTC+10:00' },
    { change: 'starts', id: 'Australia/Sydney', at: '2025-10-04T16:00:00Z', before: 'UTC+10:00', after: 'UTC+11:00' },
  ])('changes $id at the minute daylight saving $change', ({ id, at, before, after }) => {
    const minuteBefore = new Date(Date.parse(at) - 60_000).toISOString();
    expect(show(id, minuteBefore)).toBe(before);
    expect(show(id, at)).toBe(after);
  });

  it('uses today without a date, and with one that is not valid', () => {
    vi.useFakeTimers({ now: new Date(july) });
    expect(show('America/New_York')).toBe('UTC-04:00');
    expect(show('America/New_York', 'not a date')).toBe('UTC-04:00');
    vi.setSystemTime(new Date(january));
    expect(show('America/New_York')).toBe('UTC-05:00');
  });

  it('is right again when the list opens after a change', () => {
    vi.useFakeTimers({ now: new Date('2025-03-09T06:59:00Z') });
    render(<TimezonePicker aria-label="Timezone" />);
    vi.setSystemTime(new Date('2025-03-09T07:00:00Z'));
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: /Eastern/ })).toHaveTextContent('UTC-04:00');
  });

  it.each([january, july])('lists the places from west to east on %s', async (date) => {
    render(<TimezonePicker aria-label="Timezone" date={new Date(date)} />);
    await userEvent.click(screen.getByRole('combobox'));
    const minutes = screen.getAllByRole('option').map((option) => {
      const [, sign, hours, rest] = option.textContent?.match(/UTC([+-])(\d\d):(\d\d)$/) ?? [];
      return Number(`${sign}1`) * (Number(hours) * 60 + Number(rest));
    });
    expect(minutes).toHaveLength(31);
    expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
  });

  it('finds places by the offset they have on that date', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Timezone" date={new Date(july)} />);
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('-02:30');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option')).toHaveTextContent('Newfoundland');
  });
});

/* ─── A page from the server ────────────────────────────────────────────────── */

describe('TimezonePicker — a page from the server', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /* New York leaves daylight saving on 1 November 2026 at 06:00 UTC. */
  const hydrate = (date?: Date) => {
    const problems = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onRecoverableError = vi.fn();
    const picker = <TimezonePicker aria-label="Timezone" value="America/New_York" date={date} />;
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2026, 10, 1, 5, 59) });
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(picker);
    const first = container.querySelector('input')?.value;
    vi.setSystemTime(Date.UTC(2026, 10, 1, 6, 1));
    render(picker, { container, hydrate: true, onRecoverableError });
    expect(problems).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    return first;
  };

  it('starts with the name, and has the right offset when the clocks change in between', () => {
    expect(hydrate()).toBe('Eastern Time (US)');
    expect(screen.getByRole('combobox')).toHaveValue('Eastern Time (US) (UTC-05:00)');
  });

  it('has the offset from the start with a date', () => {
    expect(hydrate(new Date(Date.UTC(2026, 6, 1)))).toBe('Eastern Time (US) (UTC-04:00)');
    expect(screen.getByRole('combobox')).toHaveValue('Eastern Time (US) (UTC-04:00)');
  });
});

/* ─── Languages, other zones and clearing ───────────────────────────────────── */

describe('TimezonePicker — languages, other zones and clearing', () => {
  const july = new Date(Date.UTC(2026, 6, 1));

  it('names zones in the language, with their place', () => {
    render(<TimezonePicker aria-label="Zone" locale="fr" date={july} value="America/New_York" />);
    const { value } = screen.getByRole('combobox') as HTMLInputElement;
    expect(value).toMatch(/heure.*New York \(UTC-04:00\)$/);
  });

  it('does not call summer time winter time', () => {
    render(<TimezonePicker aria-label="Zone" locale="fr" date={july} value="Europe/Paris" />);
    const { value } = screen.getByRole('combobox') as HTMLInputElement;
    expect(value).toContain('Paris (UTC+02:00)');
    expect(value).not.toContain('normale');
  });

  it('shows a zone that is not in the list', () => {
    render(<TimezonePicker aria-label="Zone" date={july} value="Africa/Nairobi" />);
    expect(screen.getByRole('combobox')).toHaveValue('Nairobi (UTC+03:00)');
  });

  it('stays empty for something that is not a zone', () => {
    render(<TimezonePicker aria-label="Zone" date={july} value="Moon/Base" />);
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('can be cleared', async () => {
    const onChange = vi.fn();
    const ref = React.createRef<HTMLDivElement>();
    render(<TimezonePicker ref={ref} aria-label="Zone" clearable date={july} value="America/New_York" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear the timezone' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(ref.current).toBe(screen.getByRole('combobox'));
  });
});

/* ─── Which zones ────────────────────────────────────────────────────────────── */

describe('TimezonePicker — zones', () => {
  const july = new Date('2025-07-15T12:00:00Z');
  const open = () => userEvent.click(screen.getByRole('combobox'));
  const rows = () => screen.getAllByRole('option').map((row) => row.textContent);

  it('lists 31 zones, or every zone the browser knows', async () => {
    const { unmount } = render(<TimezonePicker aria-label="Timezone" date={july} />);
    await open();
    expect(rows()).toHaveLength(31);
    unmount();
    render(<TimezonePicker aria-label="Timezone" date={july} zones="all" />);
    await open();
    expect(rows().length).toBeGreaterThan(400);
    expect(new Set(rows()).size).toBe(rows().length);
    await userEvent.keyboard('buenos');
    expect(rows()).toEqual(['Buenos AiresUTC-03:00']);
  });

  it('gives the newer spelling of a place, whatever the browser calls it', async () => {
    const list = vi.spyOn(Intl, 'supportedValuesOf').mockReturnValue(['Asia/Calcutta', 'Asia/Saigon', 'Europe/Kiev']);
    vi.resetModules();
    const { TimezonePicker: Fresh } = await import('./TimezonePicker');
    const onChange = vi.fn();
    render(<Fresh aria-label="Timezone" date={july} zones="all" onChange={onChange} />);
    await open();
    expect(rows()).toHaveLength(33);
    await userEvent.keyboard('kyiv{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('Europe/Kyiv');
    list.mockRestore();
  });

  it('knows an older spelling that the app still has', async () => {
    render(<TimezonePicker aria-label="Timezone" date={july} value="Asia/Calcutta" />);
    expect(screen.getByRole('combobox')).toHaveValue('Mumbai, Kolkata (UTC+05:30)');
    await open();
    expect(rows()).toHaveLength(31);
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Mumbai, Kolkata');
  });

  it('lists only your own zones, with your own names, and skips what is not a zone', async () => {
    render(
      <TimezonePicker
        aria-label="Timezone"
        date={july}
        zones={['Asia/Tokyo', { id: 'Europe/Lisbon', label: 'Our office' }, 'Europe/Oslo', 'Moon/Base']}
      />
    );
    await open();
    expect(rows()).toEqual(['Our officeUTC+01:00', 'OsloUTC+02:00', 'TokyoUTC+09:00']);
  });

  it('shows and finds short names, for the season', async () => {
    const { rerender } = render(<TimezonePicker aria-label="Timezone" showShortNames date={july} value="America/New_York" />);
    expect(screen.getByRole('combobox')).toHaveValue('Eastern Time (US) (EDT, UTC-04:00)');
    rerender(<TimezonePicker aria-label="Timezone" showShortNames date={new Date('2025-01-15T12:00:00Z')} value="America/New_York" />);
    expect(screen.getByRole('combobox')).toHaveValue('Eastern Time (US) (EST, UTC-05:00)');
    await open();
    await userEvent.keyboard('jst');
    expect(rows()).toEqual(['TokyoJST, UTC+09:00']);
    await userEvent.clear(screen.getByRole('combobox'));
    await userEvent.keyboard('caracas');
    expect(rows()).toEqual(['CaracasUTC-04:00']);
  });

  it('can keep its own timezone, and empties when the app takes it away', async () => {
    const { unmount } = render(<TimezonePicker aria-label="Timezone" date={july} defaultValue="Asia/Tokyo" />);
    await open();
    await userEvent.keyboard('dubai{ArrowDown}{Enter}');
    expect(screen.getByRole('combobox')).toHaveValue('Dubai (UTC+04:00)');
    unmount();
    const { rerender } = render(<TimezonePicker aria-label="Timezone" value="Asia/Tokyo" />);
    rerender(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('opens at the chosen zone', () => {
    const top = vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(900);
    render(<TimezonePicker aria-label="Zone" defaultValue="Asia/Tokyo" />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox').scrollTop).toBe(900);
    top.mockRestore();
  });
});

describe('TimezonePicker — an older spelling in your own list', () => {
  const zones = [{ id: 'Asia/Calcutta', label: 'Pune office' }, { id: 'Asia/Kolkata', label: 'Again' }, 'Europe/Kiev'];

  it('keeps your label, and has each place once', async () => {
    render(<TimezonePicker aria-label="Timezone" zones={zones} value="Asia/Calcutta" />);
    expect(screen.getByRole('combobox')).toHaveValue('Pune office (UTC+05:30)');
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Pune office');
  });

  it('gives the newer spelling', async () => {
    const onChange = vi.fn();
    render(<TimezonePicker aria-label="Timezone" zones={zones} onChange={onChange} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: /Pune office/ }));
    expect(onChange).toHaveBeenCalledWith('Asia/Kolkata');
  });
});
