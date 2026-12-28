import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Card, CardBody, CardFooter, CardHeader } from './Card';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Card/Card.css']);
const cardPadding = 'var(--superui-card-padding, var(--card-padding))';

describe('Card styles', () => {
  it('uses the padding prop in the header, body, and footer', () => {
    render(
      <Card padding="spacing-24">
        <CardHeader>Header</CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    const body = screen.getByText('Body');
    expect(body.parentElement?.style.getPropertyValue('--superui-card-padding')).toBe(
      'var(--spacing-24)'
    );
    expect(resolveStyle(body, 'padding')).toContain(cardPadding);
    expect(resolveStyle(screen.getByText('Header'), 'padding-inline')).toBe(cardPadding);
    expect(resolveStyle(screen.getByText('Footer'), 'padding')).toBe(cardPadding);
  });

  it('keeps room for the focus ring of a field, even without padding', () => {
    render(<Card padding="spacing-0"><CardBody>Body</CardBody></Card>);
    expect(resolveStyle(screen.getByText('Body'), 'padding')).toContain(
      'calc(var(--border-width-focus) + var(--spacing-focus-offset))'
    );
  });

  it('shows hover and pressed layers only when it can be clicked', () => {
    render(<><Card clickable>Open</Card><Card>Plain</Card></>);
    const card = screen.getByRole('button');
    expect(resolveStyle(card, 'background-image', ['hover'])).toContain('var(--card-layer-hover)');
    expect(resolveStyle(card, 'background-image', ['hover', 'active'])).toContain('var(--card-layer-active)');
    expect(resolveStyle(screen.getByText('Plain'), 'background-image', ['hover'])).toBe('');
  });

  it('lets people scroll to content that is wider than the card', () => {
    render(<Card><CardBody>Body</CardBody></Card>);
    expect(resolveStyle(screen.getByText('Body'), 'overflow-x')).toBe('auto');
  });

  it('keeps a title, its text and the buttons together, without a line', () => {
    render(
      <Card>
        <CardHeader>Header</CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    expect(resolveStyle(screen.getByText('Body'), 'padding-block-start')).toContain('var(--spacing-component-xsmall)');
    expect(resolveStyle(screen.getByText('Footer'), 'padding-block-start')).toMatch(/^0(px)?$/);
    expect(resolveStyle(screen.getByText('Footer'), 'border-block-start')).toBe('');
  });

  it('keeps the space above a footer that has no text above it', () => {
    render(<Card><CardFooter>Footer</CardFooter></Card>);
    expect(resolveStyle(screen.getByText('Footer'), 'padding-block-start')).toBe('');
  });
});
