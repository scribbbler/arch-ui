import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { ProgressBar } from './ProgressBar';

const bar = () => screen.getByRole('progressbar');
const parts = () =>
  Array.from(document.querySelectorAll<HTMLElement>('.superui-progressbar__segment')).map((part) =>
    part.style.getPropertyValue('--superui-progress-value'),
  );

describe('ProgressBar — own start and end', () => {
  it('fills by the share between them, and is done at the end', () => {
    const { rerender } = render(<ProgressBar label="Oven" min={20} max={220} value={70} showLabel />);
    expect(bar().style.getPropertyValue('--superui-progress-value')).toBe('25%');
    expect(bar()).toHaveAttribute('aria-valuenow', '70');
    expect(bar()).toHaveAttribute('aria-valuemin', '20');
    expect(bar()).toHaveAttribute('aria-valuemax', '220');
    expect(bar()).toHaveAttribute('aria-valuetext', '25%');
    expect(bar()).not.toHaveClass('superui-progressbar--success');
    rerender(<ProgressBar label="Oven" min={20} max={220} value={300} />);
    expect(bar()).toHaveClass('superui-progressbar--success');
  });

  it('gives its words the share and the value', () => {
    render(<ProgressBar label="Oven" max={200} value={50} showLabel labels={{ value: (percent, value) => `${value} degrees, ${percent}` }} />);
    expect(screen.getByText('50 degrees, 25')).toBeInTheDocument();
    expect(bar()).toHaveAttribute('aria-valuetext', '50 degrees, 25');
  });

  it('keeps words of your own', () => {
    render(<ProgressBar label="Task" value={33} aria-valuetext="Step 1 of 3" />);
    expect(bar()).toHaveAttribute('aria-valuetext', 'Step 1 of 3');
  });

  it('says nothing extra for a plain percentage', () => {
    render(<ProgressBar label="Oven" value={40} />);
    expect(bar()).not.toHaveAttribute('aria-valuetext');
  });

  it('is empty when start and end are the same, and keeps a style', () => {
    const style = { order: 1 };
    render(<ProgressBar label="Oven" min={5} max={5} value={5} style={style} />);
    expect(bar().style.getPropertyValue('--superui-progress-value')).toBe('0%');
    expect(bar().style.order).toBe('1');
  });
});

describe('ProgressBar — steps', () => {
  it('fills each part on its own, and says how many are done', () => {
    render(<ProgressBar label="Profile" steps={4} max={8} value={5} showLabel />);
    expect(parts()).toEqual(['100%', '100%', '50%', '0%']);
    expect(bar()).toHaveAttribute('aria-valuetext', '2 of 4');
    expect(screen.getByText('2 of 4')).toBeInTheDocument();
  });

  it.each([3, 6, 7, 9, 10, 11])('counts all %i steps', (steps) => {
    const { rerender } = render(<ProgressBar label="Profile" steps={steps} max={steps} value={0} />);
    for (let value = 0; value <= steps; value += 1) {
      rerender(<ProgressBar label="Profile" steps={steps} max={steps} value={value} />);
      expect(bar()).toHaveAttribute('aria-valuetext', `${value} of ${steps}`);
    }
  });
});

describe('ProgressBar — states', () => {
  it('shows what went wrong, links it and says it once', async () => {
    const { rerender, container } = render(<ProgressBar label="Photos" value={40} errorMessage="Try again." />);
    expect(screen.queryByText('Try again.')).toBeNull();
    const failed = <ProgressBar label="Photos" value={40} status="failed" errorMessage="Try again." />;
    rerender(failed);
    expect(bar()).toHaveAttribute('aria-valuetext', 'Failed');
    expect(bar()).toHaveAccessibleDescription('Try again.');
    await waitFor(() => expect(document.body).toHaveTextContent('Photos failed. Try again.'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('stops moving when an unknown task has ended', () => {
    const { rerender } = render(<ProgressBar label="Photos" indeterminate />);
    expect(bar()).toHaveClass('superui-progressbar--indeterminate');
    rerender(<ProgressBar label="Photos" indeterminate status="failed" />);
    expect(bar()).not.toHaveClass('superui-progressbar--indeterminate');
    expect(bar().style.getPropertyValue('--superui-progress-value')).toBe('100%');
    expect(bar()).not.toHaveAttribute('aria-valuenow');
  });

  it('can be paused', () => {
    render(<ProgressBar label="Photos" value={40} status="paused" />);
    expect(bar()).toHaveAttribute('aria-valuetext', '40%, paused');
  });

  it('has a background only when asked', () => {
    const { container, rerender } = render(<ProgressBar label="Photos" />);
    expect(container.firstElementChild).not.toHaveAttribute('class');
    rerender(<ProgressBar label="Photos" hasBackground />);
    expect(container.firstElementChild).toHaveClass('superui-progressbar__wrapper--on-photo');
  });

  it('renders on a server', () => {
    expect(renderToString(<ProgressBar label="Photos" steps={2} status="failed" errorMessage="Try again." />)).toContain('Try again.');
  });
});
