import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Skeleton, SkeletonGroup } from '.';

const say = vi.hoisted(() => vi.fn());
vi.mock('../announcer', () => ({ useAnnouncer: () => say }));
beforeEach(() => { say.mockClear(); });
afterEach(() => { vi.restoreAllMocks(); });

describe('Skeleton — rows and space', () => {
  it('shows rows of text', () => {
    const { container } = render(<Skeleton rows={3} width="200px" />);
    expect(container.querySelectorAll('.superui-skeleton__row--animated')).toHaveLength(3);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild).not.toHaveClass('superui-skeleton--animated');
  });

  it('ignores rows for other shapes, and stands still when asked', () => {
    const { container } = render(<><Skeleton rows={3} variant="circular" /><Skeleton rows={2} animated={false} /></>);
    expect(container.querySelectorAll('.superui-skeleton__row')).toHaveLength(2);
    expect(container.querySelector('.superui-skeleton__row--animated')).toBeNull();
  });

  it('fills the space', () => {
    const { container } = render(<Skeleton variant="rectangular" fillSpace />);
    expect(container.firstElementChild).toHaveClass('superui-skeleton--fill');
  });
});

describe('SkeletonGroup', () => {
  const shapes = <><Skeleton rows={3} /><Skeleton /><Skeleton /></>;

  it('says loading once, then loaded, and swaps the content', async () => {
    const { rerender, container } = render(<StrictMode><SkeletonGroup placeholder={shapes}>Two classes</SkeletonGroup></StrictMode>);
    expect(say.mock.calls).toEqual([['Loading']]);
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Two classes')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    rerender(<StrictMode><SkeletonGroup isLoading={false} placeholder={shapes}>Two classes</SkeletonGroup></StrictMode>);
    expect(say.mock.calls).toEqual([['Loading'], ['Loaded']]);
    expect(container.firstElementChild).not.toHaveAttribute('aria-busy');
    expect(container.querySelector('.superui-skeleton')).toBeNull();
    expect(screen.getByText('Two classes')).toBeInTheDocument();
  });

  it('is silent when the content is there from the start', () => {
    render(<SkeletonGroup isLoading={false}>Two classes</SkeletonGroup>);
    expect(say).not.toHaveBeenCalled();
  });

  it('speaks for the groups inside it, and not at all when turned off', () => {
    render(<SkeletonGroup labels={{ loading: 'Laden' }} placeholder={<SkeletonGroup placeholder={shapes} />} />);
    expect(say.mock.calls).toEqual([['Laden']]);
    render(<SkeletonGroup isAnnounced={false} placeholder={shapes} />);
    expect(say).toHaveBeenCalledTimes(1);
  });

  it('renders on a server', () => {
    expect(renderToString(<SkeletonGroup placeholder={shapes} />)).toContain('Loading');
  });
});
