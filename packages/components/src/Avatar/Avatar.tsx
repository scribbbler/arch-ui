import React, { forwardRef, useState } from 'react';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AvatarLabels } from './Avatar.labels';
import './Avatar.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type AvatarSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge';
export type AvatarShape = 'circle' | 'square';

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** URL of the avatar image. Falls back to initials when absent or on error. */
  src?: string;
  /** Full name of the person. Drives alt text and initials. Without it, an icon of a person shows. */
  name?: string;
  /**
   * Gives each person one of six background colors, picked from the name. The same name always
   * gets the same one. The color has no meaning. Defaults to false.
   */
  isColored?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<AvatarLabels>;
  /** Rendered size. Defaults to 'medium'. */
  size?: AvatarSize;
  /** Shape of the avatar. Defaults to 'circle'. */
  shape?: AvatarShape;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? '';
  const second = words[1]?.[0] ?? '';
  return (first + second).toUpperCase();
}

/** From 1 to 6. The same on a server and in every browser. */
function getColorNumber(name: string): number {
  let sum = 0;
  for (const letter of name.trim().toLowerCase()) sum = (sum * 31 + (letter.codePointAt(0) ?? 0)) % 9973;
  return (sum % 6) + 1;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Avatar
 *
 * Displays a user's profile image with a graceful initials fallback.
 * Always provide `name` — it powers the alt text and the initials fallback.
 *
 * @example
 * <Avatar src="/images/jane.jpg" name="Jane Doe" size="medium" />
 * <Avatar name="John Smith" size="large" shape="square" />
 */
const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  {
    src,
    name = '',
    size = 'medium',
    shape = 'circle',
    isColored = false,
    labels,
    className,
    ...rest
  },
  ref
) {
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(src) && !imgError;
  const initials = getInitials(name);
  const { noName } = useWords('avatar', DEFAULT_LABELS, labels);
  const label = name.trim() ? name : noName;

  const classes = [
    'superui-avatar',
    `superui-avatar--${size}`,
    `superui-avatar--${shape}`,
    !showImage && 'superui-avatar--fallback',
    !showImage && isColored && initials && `superui-avatar--color-${getColorNumber(name)}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      ref={ref}
      className={classes}
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : label}
      {...rest}
    >
      {showImage ? (
        <img
          className="superui-avatar__image"
          src={src}
          alt={label}
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="superui-avatar__initials" aria-hidden="true">
          {initials || <PersonIcon className="superui-avatar__icon" />}
        </span>
      )}
    </span>
  );
});

export { Avatar };
export default Avatar;
