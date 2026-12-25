import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Heading, HeadingSection } from './Heading';

const first = { order: 1 };

const nested = (depth: number): React.ReactNode =>
  depth === 0 ? <Heading>Deep</Heading> : <HeadingSection>{nested(depth - 1)}</HeadingSection>;

describe('Heading', () => {
  it('takes an id and other attributes, and keeps its look with a style', () => {
    render(<Heading id="classes" data-x="1" style={first}>Classes</Heading>);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveAttribute('id', 'classes');
    expect(heading.style.order).toBe('1');
    expect(heading.style.getPropertyValue('--heading-font-size')).not.toBe('');
  });

  it.each([[0, 1], [1, 2], [3, 4], [8, 6]])('is one level lower for each section around it: %i', (depth, level) => {
    render(<>{nested(depth)}</>);
    expect(screen.getByRole('heading', { level })).toBeInTheDocument();
  });

  it('lets a level win, also on a server', () => {
    expect(renderToString(<HeadingSection><Heading level={4}>A</Heading><Heading>B</Heading></HeadingSection>)).toMatch(/<h4.*<h2/);
  });
});
