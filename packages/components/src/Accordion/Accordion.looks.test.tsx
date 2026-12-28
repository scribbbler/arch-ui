import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Accordion } from './Accordion';

const items = [{ title: 'Care', content: <a href="/care">Read more</a> }, { title: 'Returns', content: 'Two weeks' }];

describe('Accordion looks', () => {
  it('can be compact and inset, with another heading level', () => {
    const { container } = render(<Accordion items={items} density="compact" variant="inset" headingLevel={4} />);
    expect(container.firstChild).toHaveClass('superui-accordion--compact', 'superui-accordion--inset');
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2);
  });

  it('has neither, and h3, by default', () => {
    const { container } = render(<Accordion items={items} />);
    expect((container.firstChild as Element).className).toBe('superui-accordion');
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });

  it('keeps links in closed sections out of the tab order', () => {
    const { container } = render(<Accordion items={items} defaultExpanded={[1]} />);
    const style = createStyleResolver(['Accordion/Accordion.css']);
    const [closed, open] = container.querySelectorAll('.superui-accordion__panel-inner');
    expect(style(closed, 'visibility')).toBe('hidden');
    expect(style(open, 'visibility')).toBe('visible');
  });
});
