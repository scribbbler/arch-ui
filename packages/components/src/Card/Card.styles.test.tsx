import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Card, CardBody, CardFooter, CardHeader } from './Card';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Card/Card.css']);
const cardPadding = 'var(--superui-card-padding, var(--spacing-component-md))';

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
    expect(resolveStyle(body, 'padding')).toBe(cardPadding);
    ['Header', 'Footer'].forEach((text) => {
      expect(resolveStyle(screen.getByText(text), 'padding-inline')).toBe(cardPadding);
    });
  });
});
