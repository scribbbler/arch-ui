import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Box } from './Box';

const resolveStyle = createStyleResolver(['Box/Box.css']);

describe('Box — color, size and place', () => {
  it('takes tokens, full, fit and 0', () => {
    render(
      <Box color="color-text-inverse" width="full" maxWidth="size-container-small" height="fit" position="absolute" top="0" end="spacing-component-small" zIndex="z-semantic-raised">
        Note
      </Box>
    );
    const { style } = screen.getByText('Note');
    const read = (name: string) => style.getPropertyValue(`--box-${name}`);
    expect(read('color')).toBe('var(--color-text-inverse)');
    expect(read('width')).toBe('100%');
    expect(read('max-width')).toBe('var(--size-container-small)');
    expect(read('height')).toBe('fit-content');
    expect(read('position')).toBe('absolute');
    expect(read('top')).toBe('0');
    expect(read('end')).toBe('var(--spacing-component-small)');
    expect(read('z-index')).toBe('var(--z-semantic-raised)');
    expect(resolveStyle(screen.getByText('Note'), 'position')).toBe('var(--box-position, static)');
  });

  it('can change with the screen', () => {
    render(<Box width={{ base: 'full', large: 'size-container-small' }}>Note</Box>);
    expect(screen.getByText('Note').style.getPropertyValue('--box-width')).toContain('var(--superui-at-large, var(--size-container-small))');
  });

  it('sets nothing without the props, so a class of your own can', () => {
    render(<Box padding="spacing-component-small">Note</Box>);
    expect(screen.getByText('Note')).toHaveClass('superui-box', { exact: true });
  });
});
