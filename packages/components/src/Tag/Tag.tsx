import React, { forwardRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import './Tag.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TagVariant = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Colour palette variant. Defaults to 'neutral'. */
  variant?: TagVariant;
  /**
   * When provided, renders a close button that invokes this callback.
   * The button receives aria-label="Remove {children}".
   */
  onRemove?: () => void;
  /**
   * Whether the close button is visible when onRemove is provided.
   * Defaults to true when onRemove is provided.
   */
  closeable?: boolean;
  /**
   * When true, makes the tag behave like a toggle chip.
   * The entire tag becomes clickable (via onClick).
   */
  clickable?: boolean;
  /**
   * Whether the tag is currently in a checked/selected state.
   * Only relevant when clickable is true.
   */
  isChecked?: boolean;
  /** Optional icon rendered at the inline-start of the label. */
  icon?: React.ReactNode;
  /** Label content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Tag
 *
 * A removable categorisation label with optional icon support.
 * Provide `onRemove` to render a close button.
 *
 * @example
 * <Tag variant="info">Design</Tag>
 * <Tag variant="success" onRemove={() => removeTag('react')}>React</Tag>
 * <Tag icon={<StarIcon />} onRemove={handleRemove}>Starred</Tag>
 */
const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  {
    variant = 'neutral',
    onRemove,
    closeable,
    clickable = false,
    isChecked,
    icon,
    children,
    className,
    ...rest
  },
  ref
) {
  const showRemove = onRemove != null && closeable !== false;

  const classes = [
    'superui-tag',
    'superui-tag--sm',
    `superui-tag--${variant}`,
    clickable && 'superui-tag--clickable',
    clickable && isChecked && 'superui-tag--checked',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const removeLabel =
    typeof children === 'string' ? `Remove ${children}` : 'Remove';

  return (
    <span
      ref={ref}
      className={classes}
      role={clickable ? 'option' : undefined}
      aria-selected={clickable ? Boolean(isChecked) : undefined}
      tabIndex={clickable ? 0 : undefined}
      {...rest}
    >
      {icon && (
        <span className="superui-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="superui-tag__label">{children}</span>
      {showRemove && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="superui-tag__remove"
          aria-label={removeLabel}
          onClick={onRemove}
          startEnhancer={<CloseIcon size={16} />}
        />
      )}
    </span>
  );
});

export { Tag };
export default Tag;
