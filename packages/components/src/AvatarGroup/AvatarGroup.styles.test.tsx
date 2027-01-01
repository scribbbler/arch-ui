import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Avatar } from '../Avatar';
import { AvatarGroup } from './AvatarGroup';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['AvatarGroup/AvatarGroup.css']);
const overlap = 'calc(-1 * var(--superui-avatar-group-overlap))';

describe('AvatarGroup styles', () => {
  it('overlaps every avatar after the first, and the overflow count', () => {
    render(
      <AvatarGroup max={3}>
        {['Ann', 'Ben', 'Cam', 'Dee', 'Eli'].map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
    );
    const items = Array.from(screen.getByRole('group').children);
    expect(items).toHaveLength(4);
    expect(items[3]).toHaveTextContent('+2');
    const margins = items.map((item) => resolveStyle(item, 'margin-inline-start'));
    expect(margins).toEqual([expect.stringMatching(/^0(px)?$/), overlap, overlap, overlap]);
  });

  it('overlaps more at larger sizes', () => {
    const overlapAt = (size: 'xsmall' | 'xxlarge') => {
      const { container } = render(
        <AvatarGroup size={size}>
          <Avatar name="Ann" />
        </AvatarGroup>
      );
      return resolveStyle(container.children[0], '--superui-avatar-group-overlap');
    };
    expect(overlapAt('xsmall')).toBe('var(--spacing-component-xsmall)');
    expect(overlapAt('xxlarge')).toBe('var(--spacing-component-xlarge)');
  });
});
