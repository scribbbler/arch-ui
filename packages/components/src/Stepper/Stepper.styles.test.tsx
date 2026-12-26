import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Stepper } from './Stepper';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Stepper/Stepper.css']);

describe('Stepper width', () => {
  it('is as wide as its content', () => {
    render(<Stepper aria-label="Guests" defaultValue={2} data-testid="stepper" />);
    expect(resolveStyle(screen.getByTestId('stepper'), 'inline-size')).toBe('fit-content');
  });

  it('fills its container with fullWidth', () => {
    render(<Stepper aria-label="Guests" defaultValue={2} fullWidth data-testid="stepper" />);
    expect(resolveStyle(screen.getByTestId('stepper'), 'inline-size')).toBe('100%');
  });
});
