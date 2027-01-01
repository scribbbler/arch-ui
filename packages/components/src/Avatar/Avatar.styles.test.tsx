import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { AvatarGroup } from '../AvatarGroup';
import { Avatar } from './Avatar';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Avatar/Avatar.css', 'AvatarGroup/AvatarGroup.css']);
const themes: Theme[] = ['light', 'dark'];
const sizes = ['xsmall', 'small', 'medium', 'large', 'xlarge', 'xxlarge'] as const;
const shapes = ['circle', 'square'] as const;

const background = (avatar: Element) =>
  resolveStyle(avatar, 'background-color') || 'transparent';

function expectReadableInitials(avatar: Element, initials: Element) {
  themes.forEach((theme) => {
    const ratio = contrast(resolveStyle(initials, 'color'), [background(avatar)], theme);
    expect(ratio, theme).toBeGreaterThanOrEqual(4.5);
  });
}

describe('Avatar styles', () => {
  describe.each(shapes)('%s', (shape) => {
    it.each(sizes)('shows readable initials at size %s', (size) => {
      render(<Avatar name="Jane Doe" size={size} shape={shape} />);
      expectReadableInitials(screen.getByRole('img'), screen.getByText('JD'));
    });
  });

  it('shows readable initials after the image fails to load', () => {
    render(<Avatar name="Jane Doe" src="/broken.jpg" />);
    fireEvent.error(screen.getByRole('img'));
    expectReadableInitials(screen.getByRole('img'), screen.getByText('JD'));
  });

  it('shows readable initials inside AvatarGroup', () => {
    render(
      <AvatarGroup>
        <Avatar name="Jane Doe" />
      </AvatarGroup>
    );
    expectReadableInitials(screen.getByRole('img'), screen.getByText('JD'));
  });

  it('adds no background behind an image', () => {
    const { container } = render(<Avatar name="Jane Doe" src="/jane.jpg" />);
    expect(background(container.children[0])).toBe('transparent');
  });
});
