import { useRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useScrollRegion } from './useScrollRegion';

/* jsdom has no layout, so the test says how big things are. */
let resize: () => void = () => undefined;
const setSize = (scrollWidth: number, scrollHeight = 100) => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(100);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight);
  act(() => resize());
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe = vi.fn();
      disconnect = vi.fn();
    }
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Frame({ caption, ...table }: { caption?: string } & React.TableHTMLAttributes<HTMLTableElement>) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} data-testid="frame" {...useScrollRegion(ref)}>
      <table {...table}>
        {caption && <caption>{caption}</caption>}
        <tbody>
          <tr>
            <td>6</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

describe('useScrollRegion', () => {
  it('is no stop for Tab while everything fits', () => {
    render(<Frame caption="Projects" />);
    setSize(100);
    expect(screen.getByTestId('frame')).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it.each([
    ['sideways', 300, 100],
    ['down', 100, 300],
  ])('takes focus and the name of the table when it scrolls %s', async (_, width, height) => {
    const { container } = render(<Frame caption="Projects" />);
    setSize(width, height);
    expect(screen.getByRole('region', { name: 'Projects' })).toHaveAttribute('tabindex', '0');
    expect(await axe(container)).toHaveNoViolations();
    setSize(100);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('knows a table that is named in another way, also when the name changes', () => {
    const { rerender } = render(<Frame aria-label="Files" />);
    setSize(300);
    expect(screen.getByRole('region', { name: 'Files' })).toBeInTheDocument();
    rerender(<Frame aria-label="Photos" />);
    expect(screen.getByRole('region', { name: 'Photos' })).toBeInTheDocument();
    rerender(
      <>
        <h2 id="title">Teams</h2>
        <Frame aria-labelledby="title" />
      </>
    );
    setSize(300);
    expect(screen.getByRole('region', { name: 'Teams' })).toBeInTheDocument();
  });

  it('can still be scrolled without a name', () => {
    render(<Frame />);
    setSize(300);
    expect(screen.getByTestId('frame')).toHaveAttribute('tabindex', '0');
    expect(screen.getByTestId('frame')).not.toHaveAttribute('role');
  });
});
