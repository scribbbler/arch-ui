import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TabsMotion } from './TabsMotion';

const defaultTabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'settings', label: 'Settings' },
  { key: 'billing', label: 'Billing' },
];

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('TabsMotion — rendering', () => {
  it('renders without crashing', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });

  it('renders all tabs', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
  });

  it('renders tab labels', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Billing')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = render(
      <TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} className="custom" />
    );
    expect(container.firstChild).toHaveClass('custom');
  });

  it('forwards a ref to the root element', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TabsMotion ref={ref} tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });

  it('shows the other icon only while the tab is open', () => {
    const icons = { artwork: <i data-testid="line" />, activeArtwork: <i data-testid="filled" /> };
    render(
      <TabsMotion
        activeKey="one"
        onChange={() => undefined}
        tabs={[{ key: 'one', label: 'One', ...icons }, { key: 'two', label: 'Two', ...icons }]}
      />
    );
    expect(screen.getByRole('tab', { name: 'One' })).toContainElement(screen.getByTestId('filled'));
    expect(screen.getByRole('tab', { name: 'Two' })).toContainElement(screen.getByTestId('line'));
  });
});

/* ─── Active tab ─────────────────────────────────────────────────────────────── */

describe('TabsMotion — active tab', () => {
  it('marks the active tab with aria-selected=true', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="settings" onChange={vi.fn()} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false');
  });

  it('applies active class to the active tab', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="billing" onChange={vi.fn()} />);
    expect(screen.getByText('Billing').closest('button')).toHaveClass(
      'superui-tabs-motion__tab--active'
    );
  });

  it('gives the active tab tabIndex 0 and others -1', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('tabindex', '0');
    expect(tabs[1]).toHaveAttribute('tabindex', '-1');
    expect(tabs[2]).toHaveAttribute('tabindex', '-1');
  });
});

/* ─── Fill mode ──────────────────────────────────────────────────────────────── */

describe('TabsMotion — fill', () => {
  it('applies fixed fill class', () => {
    const { container } = render(
      <TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} fill="fixed" />
    );
    expect(container.firstChild).toHaveClass('superui-tabs-motion--fill-fixed');
  });

  it('does not apply fixed fill class for intrinsic (default)', () => {
    const { container } = render(
      <TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />
    );
    expect(container.firstChild).not.toHaveClass('superui-tabs-motion--fill-fixed');
  });
});

/* ─── Interactivity ──────────────────────────────────────────────────────────── */

describe('TabsMotion — interactivity', () => {
  it('calls onChange when a tab is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TabsMotion tabs={defaultTabs} activeKey="overview" onChange={onChange} />);
    await user.click(screen.getByText('Billing'));
    expect(onChange).toHaveBeenCalledWith('billing');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('TabsMotion — accessibility', () => {
  it('tablist has horizontal orientation', () => {
    render(<TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('passes axe with default props', async () => {
    const { container } = render(
      <TabsMotion tabs={defaultTabs} activeKey="overview" onChange={vi.fn()} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Indicator ──────────────────────────────────────────────────────────────── */

describe('TabsMotion — indicator', () => {
  /* A 300px list with a 100px tab whose left edge is 180px in. */
  const mockLayout = () => {
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(180);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300);
  };

  afterEach(() => {
    vi.restoreAllMocks();
    document.head.querySelector('[data-test-rtl]')?.remove();
  });

  const getIndicator = () => {
    const { container } = render(
      <TabsMotion tabs={defaultTabs} activeKey={defaultTabs[0].key} onChange={() => undefined} />
    );
    return container.querySelector('.superui-tabs-motion__indicator');
  };

  it('moves right from the left edge', () => {
    mockLayout();
    expect(getIndicator()).toHaveStyle({ transform: 'translateX(180px)', width: '100px' });
  });

  it('moves left from the right edge in right-to-left layouts', () => {
    mockLayout();
    /* jsdom doesn't pass direction down from an ancestor. */
    const style = document.createElement('style');
    style.dataset.testRtl = '';
    style.textContent = '[role="tablist"] { direction: rtl; }';
    document.head.append(style);
    expect(getIndicator()).toHaveStyle({ transform: 'translateX(-20px)', width: '100px' });
  });
});
