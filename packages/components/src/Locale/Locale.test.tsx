import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import { LocaleProvider, useLocale } from './LocaleProvider';
import en_US from './en_US';
import { Alert } from '../Alert';

/* ─── useLocale defaults ────────────────────────────────────────────────────── */

describe('useLocale — defaults', () => {
  it('returns en_US defaults without a provider', () => {
    const { result } = renderHook(() => useLocale());
    expect(result.current).toEqual(en_US);
  });

  it('returns the correct dialog strings', () => {
    const { result } = renderHook(() => useLocale());
    expect(result.current.dialog.confirm).toBe('Confirm');
    expect(result.current.dialog.cancel).toBe('Cancel');
  });
});

/* ─── LocaleProvider with partial overrides ─────────────────────────────────── */

describe('LocaleProvider — partial overrides', () => {
  it('merges a partial override into en_US defaults', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <LocaleProvider locale={{ dialog: { confirm: 'Vale' } }}>{children}</LocaleProvider>
    );

    const { result } = renderHook(() => useLocale(), { wrapper });
    // Overridden value
    expect(result.current.dialog.confirm).toBe('Vale');
    // Non-overridden values remain default
    expect(result.current.dialog.cancel).toBe('Cancel');
  });

  it('preserves unrelated locale sections', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <LocaleProvider locale={{ alert: { close: 'Dismiss' } }}>{children}</LocaleProvider>
    );

    const { result } = renderHook(() => useLocale(), { wrapper });
    expect(result.current.alert.dismiss).toBe('Dismiss');
    // Unrelated sections are untouched
    expect(result.current.pagination.nextPage).toBe('Go to next page');
  });
});

/* ─── Nested providers ──────────────────────────────────────────────────────── */

describe('LocaleProvider — nested', () => {
  it('inner provider merges over outer provider', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <LocaleProvider locale={{ modal: { close: 'Outer close' } }}>
        <LocaleProvider locale={{ dialog: { confirm: 'Inner confirm' } }}>
          {children}
        </LocaleProvider>
      </LocaleProvider>
    );

    const { result } = renderHook(() => useLocale(), { wrapper });
    // Outer override persists
    expect(result.current.modal.close).toBe('Outer close');
    // Inner override applied
    expect(result.current.dialog.confirm).toBe('Inner confirm');
    // Default still present
    expect(result.current.dialog.cancel).toBe('Cancel');
  });
});

/* ─── Old names ─────────────────────────────────────────────────────────────── */

describe('LocaleProvider — names from before', () => {
  it('still work', () => {
    const { result } = renderHook(() => useLocale(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <LocaleProvider
          locale={{
            alert: { close: 'A' },
            toast: { close: 'B' },
            datatable: { loadingState: 'C' },
            datepicker: { previousMonth: 'D', nextMonth: 'E' },
            pagination: { prev: 'F', next: 'G', preposition: 'von' },
          }}
        >
          {children}
        </LocaleProvider>
      ),
    });
    const { alert, toast, datatable, calendar, pagination } = result.current;
    expect([alert.dismiss, toast.dismiss, datatable.loading, calendar.previousMonth, calendar.nextMonth]).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect([pagination.previousPage, pagination.nextPage, pagination.ofPages(3)]).toEqual(['F', 'G', 'von 3']);
  });

  it('give way to the new ones', () => {
    render(<LocaleProvider locale={{ alert: { close: 'Alt', dismiss: 'Neu' } }}><Alert title="1" closeable onClose={() => undefined} /></LocaleProvider>);
    expect(screen.getByRole('button', { name: 'Neu' })).toBeInTheDocument();
  });
});

/* ─── Integration with components ───────────────────────────────────────────── */

describe('LocaleProvider — integration', () => {
  function LocaleConsumer() {
    const locale = useLocale();
    return <span data-testid="close-label">{locale.modal.close}</span>;
  }

  it('provides locale values to consumer components', () => {
    render(
      <LocaleProvider locale={{ modal: { close: 'Schliessen' } }}>
        <LocaleConsumer />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('close-label')).toHaveTextContent('Schliessen');
  });

  it('uses defaults when no override is provided', () => {
    render(<LocaleConsumer />);
    expect(screen.getByTestId('close-label')).toHaveTextContent('Close');
  });
});
