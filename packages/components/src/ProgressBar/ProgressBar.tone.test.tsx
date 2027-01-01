import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { ProgressBar } from './ProgressBar';

const resolveStyle = createStyleResolver(['ProgressBar/ProgressBar.css']);
const fill = () => document.querySelector('.superui-progressbar__fill') as HTMLElement;

describe('ProgressBar — tone and accent', () => {
  it('is yellow while it is going', () => {
    render(<ProgressBar label="Storage used" value={92} tone="warning" />);
    expect(resolveStyle(fill(), 'background-color')).toBe('var(--progress-bar-fill-warning)');
  });

  it.each([
    ['done', 'var(--progress-bar-fill-done)'],
    ['failed', 'var(--progress-bar-fill-failed)'],
    ['paused', 'var(--progress-bar-fill-paused)'],
  ] as const)('keeps the color of %s', (status, color) => {
    render(<ProgressBar label="Storage used" value={92} tone="warning" status={status} />);
    expect(resolveStyle(fill(), 'background-color')).toBe(color);
  });

  it('can have an accent of its own', () => {
    render(<ProgressBar label="Storage used" value={20} accent="purple" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-own-accent', 'purple');
    expect(resolveStyle(fill(), 'background-color')).toBe('var(--progress-bar-fill)');
  });
});
