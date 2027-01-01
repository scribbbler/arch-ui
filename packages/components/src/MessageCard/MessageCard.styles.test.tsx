import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Button } from '../Button';
import { MessageCard } from './MessageCard';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveCard = createStyleResolver(['MessageCard/MessageCard.css']);
const resolveButton = createStyleResolver(['Button/Button.css']);

describe('MessageCard styles', () => {
  it.each(['background-color', 'color'])('gives a plain button the %s of a secondary Button', (property) => {
    render(
      <>
        <MessageCard heading="New chairs" buttonLabel="See colors" />
        <Button kind="secondary">Reference</Button>
      </>
    );
    const own = resolveCard(screen.getByRole('button', { name: 'See colors' }), property);
    expect(own).toMatch(/^var\(--color-action-secondary/);
    expect(own).toBe(resolveButton(screen.getByRole('button', { name: 'Reference' }), property));
  });
});
