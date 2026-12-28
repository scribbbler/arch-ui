import React, { forwardRef, Children } from 'react';
import { useWords } from '../Locale/useWords';
import { AVATAR_GROUP_WORDS } from './AvatarGroup.labels';
import './AvatarGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type AvatarGroupSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge';

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Maximum number of avatars to show. Extras are collapsed into a '+N' badge.
   * When undefined, all children are shown.
   */
  max?: number;
  /** Size forwarded to all contained avatars and the overflow badge. Defaults to 'medium'. */
  size?: AvatarGroupSize;
  /** Avatar components to display. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AvatarGroup
 *
 * Renders a visually overlapping row of Avatar components. Use the `max` prop
 * to limit visible avatars and show an overflow count badge for the rest.
 *
 * @example
 * <AvatarGroup max={3} size="medium">
 *   <Avatar name="Alice Smith" src="/alice.jpg" size="medium" />
 *   <Avatar name="Bob Jones" size="medium" />
 *   <Avatar name="Carol White" size="medium" />
 *   <Avatar name="Dan Brown" size="medium" />
 * </AvatarGroup>
 */
const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  function AvatarGroup(
    {
      max,
      size = 'medium',
      children,
      className,
      ...rest
    },
    ref
  ) {
    const { more } = useWords('avatarGroup', AVATAR_GROUP_WORDS);
    const allChildren = Children.toArray(children);
    const hasMax = typeof max === 'number' && max > 0;
    const visibleChildren = hasMax ? allChildren.slice(0, max) : allChildren;
    const overflowCount = hasMax ? allChildren.length - (max ?? 0) : 0;

    const classes = [
      'superui-avatar-group',
      `superui-avatar-group--${size}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        ref={ref}
        className={classes}
        role="group"
        {...rest}
      >
        {visibleChildren.map((child, index) => (
          <span key={index} className="superui-avatar-group__item">
            {child}
          </span>
        ))}
        {overflowCount > 0 && (
          <span
            className="superui-avatar-group__overflow"
            aria-label={more(overflowCount)}
            role="img"
          >
            +{overflowCount}
          </span>
        )}
      </div>
    );
  }
);

export { AvatarGroup };
export default AvatarGroup;
