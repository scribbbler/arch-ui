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

describe('ProgressSteps with little room', () => {
  const inPlace = (width: number) =>
    createStyleResolver(['ProgressSteps/ProgressSteps.css'], {
      queries: { '(width < 280px)': width < 280, '(width < 480px)': width < 480, '(width < 600px)': width < 600 },
    });
  const resolve = inPlace(260);
  const size = (count: number, width: number) => {
    render(<ProgressSteps steps={Array.from({ length: count }, (_, index) => ({ label: `Step ${index + 1}` }))} currentStep={0} />);
    return inPlace(width)(screen.getByText('Step 1'), 'font-size').replace(/.*label-(\w+)-.*/, '$1');
  };

  it.each([
    [3, 500, 'medium'],
    [3, 300, 'medium'],
    [3, 260, 'small'],
    [4, 500, 'medium'],
    [4, 260, 'small'],
    [5, 340, 'small'],
  ])('writes %i steps at %ipx in the %s size, so the words stay whole', (count, width, expected) => {
    expect(size(count, width)).toBe(expected);
  });

  it('looks at its own width, and gives longer words more of it', () => {
    render(<ProgressSteps steps={steps} currentStep={1} />);
    expect(resolve(screen.getByRole('list'), 'container')).toContain('inline-size');
    expect(resolve(screen.getAllByRole('listitem')[0], 'flex-basis')).toBe('min-content');
  });

  it('draws each line in two halves of one color', () => {
    render(<ProgressSteps steps={steps} currentStep={1} />);
    const color = (index: number, half: '::before' | '::after') => resolve(screen.getAllByRole('listitem')[index], 'background-color', [], half);
    expect([color(0, '::before'), color(0, '::after'), color(1, '::before')]).toEqual(['', 'var(--progress-steps-line-complete)', 'var(--progress-steps-line-complete)']);
    expect([color(1, '::after'), color(2, '::before'), color(2, '::after')]).toEqual(['var(--progress-steps-line)', 'var(--progress-steps-line)', '']);
  });
});
