import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { ProgressSteps } from './ProgressSteps';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['ProgressSteps/ProgressSteps.css']);
const themes: Theme[] = ['light', 'dark'];
const steps = [{ label: 'Account' }, { label: 'Payment' }, { label: 'Review' }];
const states = ['completed', 'current', 'upcoming'] as const;

function getCircle(index: number) {
  const circle = screen.getAllByRole('listitem')[index].querySelector('.superui-progress-steps__circle');
  if (!circle) throw new Error(`Step ${index} has no circle`);
  return circle;
}

describe('ProgressSteps styles', () => {
  it.each(states)('gives the %s step a circle large enough for its number', (state) => {
    render(<ProgressSteps steps={steps} currentStep={1} />);
    const circle = getCircle(states.indexOf(state));
    expect(resolveStyle(circle, 'inline-size')).toBe('var(--progress-steps-marker-size)');
    expect(resolveStyle(circle, 'block-size')).toBe('var(--progress-steps-marker-size)');
  });

  describe.each(themes)('%s theme', (theme) => {
    it.each(states)('has a readable number or check mark in the %s step', (state) => {
      render(<ProgressSteps steps={steps} currentStep={1} />);
      const circle = getCircle(states.indexOf(state));
      const ratio = contrast(resolveStyle(circle, 'color'), [resolveStyle(circle, 'background-color')], theme);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });

  /* Each accent sets a fill and a text color that go together, so use the pair. */
  it.each(['completed', 'current'] as const)('gives the %s step the text color made for its fill', (state) => {
    render(<ProgressSteps steps={steps} currentStep={1} />);
    const circle = getCircle(states.indexOf(state));
    expect(resolveStyle(circle, 'background-color')).toBe('var(--progress-steps-marker-bg-active)');
    expect(resolveStyle(circle, 'color')).toBe('var(--progress-steps-marker-text-active)');
  });

  it.each(['horizontal', 'vertical'] as const)('joins %s steps with a line, except the last', (orientation) => {
    render(<ProgressSteps steps={steps} currentStep={1} orientation={orientation} />);
    const lines = screen
      .getAllByRole('listitem')
      .map((step) => resolveStyle(step, 'background-color', [], '::after'));
    expect(lines).toEqual([
      'var(--progress-steps-line-complete)',
      'var(--progress-steps-line)',
      '',
    ]);
  });
});

describe('ProgressSteps on a narrow screen', () => {
  const resolve = createStyleResolver(['ProgressSteps/ProgressSteps.css'], { queries: { '(width < 480px)': true } });
  const size = (count: number) => {
    render(<ProgressSteps steps={Array.from({ length: count }, (_, index) => ({ label: `Step ${index + 1}` }))} currentStep={0} />);
    return resolve(screen.getByText('Step 1'), 'font-size');
  };

  it('has smaller words with five steps, so they stay whole', () => {
    expect(size(5)).toBe('var(--typography-scale-label-small-font-size)');
  });

  it('keeps its size with four', () => {
    expect(size(4)).toBe('var(--typography-scale-label-medium-font-size)');
  });
});
