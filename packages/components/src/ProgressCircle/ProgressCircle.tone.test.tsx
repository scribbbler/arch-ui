import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Countdown } from './Countdown';
import { ProgressCircle, ProgressPill } from './ProgressCircle';

const resolveStyle = createStyleResolver(['ProgressCircle/ProgressCircle.css']);
const find = (name: string) => document.querySelector(`.superui-progress-${name}`) as HTMLElement;

describe('ProgressCircle — tone and accent', () => {
  it('has a yellow ring while it is going', () => {
    render(<ProgressCircle label="Almost full" value={92} tone="warning" />);
    expect(resolveStyle(find('circle__fill'), 'stroke')).toBe('var(--progress-circle-fill-warning)');
  });

  it('has a yellow pill with words that fit it', () => {
    render(<ProgressPill label="Almost full" value={92} tone="warning" />);
    expect(resolveStyle(find('pill__fill'), 'background-color')).toBe('var(--progress-circle-pill-fill-warning)');
    expect(resolveStyle(find('pill__fill'), 'color')).toBe('var(--progress-circle-pill-fill-warning-text)');
  });

  it('keeps the color of an ending', () => {
    render(<ProgressCircle label="Almost full" value={100} tone="warning" />);
    expect(resolveStyle(find('circle__fill'), 'stroke')).toBe('var(--progress-circle-fill-done)');
  });

  it.each(['circle', 'pill'] as const)('gives a countdown (%s) a tone and an accent', (shape) => {
    render(<Countdown label="Wheel" duration={60} shape={shape} tone="warning" accent="teal" isPaused={false} />);
    expect(document.querySelector('[data-own-accent="teal"]')).toHaveClass(`superui-progress-${shape}--warning`);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('tone');
  });
});
