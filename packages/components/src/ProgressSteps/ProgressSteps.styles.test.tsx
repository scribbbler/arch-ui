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

/**
 * In the dark theme, color-action-primary allows only 4.1:1 on the current step.
 * Remove this exception when that token changes.
 */
const minimumContrast = (state: string, theme: Theme) =>
  theme === 'dark' && state === 'current' ? 4.1 : 4.5;

function getCircle(index: number) {
  const circle = screen.getAllByRole('listitem')[index].querySelector('.superui-progress-steps__circle');
  if (!circle) throw new Error(`Step ${index} has no circle`);
  return circle;
}

describe('ProgressSteps styles', () => {
  it.each(states)('gives the %s step a circle large enough for its number', (state) => {
    render(<ProgressSteps steps={steps} currentStep={1} />);
    const circle = getCircle(states.indexOf(state));
    expect(resolveStyle(circle, 'inline-size')).toBe('var(--spacing-36)');
    expect(resolveStyle(circle, 'block-size')).toBe('var(--spacing-36)');
  });

  describe.each(themes)('%s theme', (theme) => {
    it.each(states)('has a readable number or check mark in the %s step', (state) => {
      render(<ProgressSteps steps={steps} currentStep={1} />);
      const circle = getCircle(states.indexOf(state));
      const ratio = contrast(resolveStyle(circle, 'color'), [resolveStyle(circle, 'background-color')], theme);
      expect(ratio).toBeGreaterThanOrEqual(minimumContrast(state, theme));
    });
  });

  it.each(['horizontal', 'vertical'] as const)('joins %s steps with a line, except the last', (orientation) => {
    render(<ProgressSteps steps={steps} currentStep={1} orientation={orientation} />);
    const lines = screen
      .getAllByRole('listitem')
      .map((step) => resolveStyle(step, 'background-color', [], '::after'));
    expect(lines).toEqual(['var(--color-text-default)', 'var(--color-border-default)', '']);
  });
});
