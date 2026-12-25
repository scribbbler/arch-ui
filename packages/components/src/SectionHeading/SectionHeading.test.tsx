import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Button } from '../Button';
import { createStyleResolver } from '../test-utils/cascade';
import { SectionHeading } from './SectionHeading';

const full = (
  <SectionHeading
    title="This week's classes"
    description="Book by noon the day before."
    endEnhancer={<Button>See all classes</Button>}
  />
);

describe('SectionHeading', () => {
  it('is a level 2 heading by default', () => {
    render(<SectionHeading title="Classes" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Classes' })).toBeInTheDocument();
  });

  it.each([1, 2, 3, 4, 5, 6] as const)('uses level %i', (level) => {
    render(<SectionHeading title="Classes" level={level} />);
    expect(screen.getByRole('heading', { level })).toBeInTheDocument();
  });

  it.each(['small', 'medium', 'large'] as const)('changes only the look with size %s', (size) => {
    const { container } = render(<SectionHeading title="Classes" size={size} />);
    expect(container.firstChild).toHaveClass(`superui-section-heading--${size}`);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('keeps the description and the button out of the heading', () => {
    render(full);
    expect(screen.getByRole('heading')).toHaveTextContent(/^This week's classes$/);
    expect(screen.getByRole('heading')).not.toContainElement(screen.getByRole('button'));
    expect(screen.getByText('Book by noon the day before.')).toBeInTheDocument();
  });

  it('names a section through titleId', () => {
    render(
      <section aria-labelledby="classes">
        <SectionHeading title="Classes" titleId="classes" />
      </section>
    );
    expect(screen.getByRole('region', { name: 'Classes' })).toBeInTheDocument();
  });

  it('passes on className, other attributes and the ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<SectionHeading ref={ref} title="Classes" className="mine" data-testid="root" />);
    expect(screen.getByTestId('root')).toBe(ref.current);
    expect(ref.current).toHaveClass('superui-section-heading', 'mine');
  });

  it('shows placeholders, and no heading or button, while loading', () => {
    const { container } = render(React.cloneElement(full, { isLoading: true }));
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('.superui-skeleton')).toHaveLength(2);
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });

  it('takes its loading words from labels', () => {
    render(<SectionHeading isLoading title="Cours" labels={{ loading: 'Chargement' }} />);
    expect(screen.getByText('Chargement')).toBeInTheDocument();
  });

  it('moves the end down when there is no room, and breaks long words', () => {
    const { container } = render(full);
    const getStyle = createStyleResolver(['SectionHeading/SectionHeading.css']);
    const root = container.firstChild as Element;
    expect(getStyle(root, 'flex-wrap')).toBe('wrap');
    expect(getStyle(root.firstElementChild as Element, 'overflow-wrap')).toBe('anywhere');
  });

  it('renders on a server', () => {
    expect(renderToString(full)).toContain('<h2');
  });

  it.each([false, true])('has no accessibility violations (loading: %s)', async (isLoading) => {
    const { container } = render(React.cloneElement(full, { isLoading }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
