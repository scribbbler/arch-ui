import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Accordion } from './Accordion';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Accordion/Accordion.css']);

describe('Accordion styles', () => {
  it('lines the open text up with its title', () => {
    render(<Accordion items={[{ title: 'Title', content: 'Text' }]} />);
    const content = screen.getByText('Text').closest('.superui-accordion__content') as Element;
    expect(resolveStyle(content, 'padding-inline')).toBe('var(--accordion-padding-x)');
    expect(resolveStyle(screen.getByRole('button'), 'padding-inline')).toBe('var(--accordion-padding-x)');
  });
});
