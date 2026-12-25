import React, { forwardRef, useRef } from 'react';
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
   * When true, the whole tag can be pressed: with a click, Enter or Space. All of them
   * call onClick. It is a button for assistive technology. Pass role="option" when it
   * sits in a list box.
   */
  clickable?: boolean;
  /**
   * Whether the tag is currently in a checked/selected state.
   * Only relevant when clickable is true. Leave it out when pressing the tag does not
   * switch it on or off.
   */
  isChecked?: boolean;
  /** Disables pressing and removing the tag. Defaults to false. */
  disabled?: boolean;
  /** Optional icon rendered at the inline-start of the label. */
  icon?: React.ReactNode;
  /** Label content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** The attribute that says "checked" depends on the role. */
const checkedAttribute: Record<string, string> = {
  button: 'aria-pressed',
  option: 'aria-selected',
  checkbox: 'aria-checked',
  radio: 'aria-checked',
  switch: 'aria-checked',
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Tag
 *
 * A removable categorisation label with optional icon support.
 * Provide `onRemove` to render a close button, and `clickable` with `onClick` to make
 * the tag itself something to press.
 *
 * @example
 * <Tag variant="info">Design</Tag>
 * <Tag variant="success" onRemove={() => removeTag('react')}>React</Tag>
 * <Tag icon={<StarIcon />} onRemove={handleRemove}>Starred</Tag>
 * <Tag clickable isChecked={onSale} onClick={() => setOnSale(!onSale)}>On sale</Tag>
 */
const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  {
    variant = 'neutral',
    onRemove,
    closeable,
    clickable = false,
    isChecked,
    disabled = false,
    icon,
    children,
    className,
    onClick,
    ...rest
  },
  ref
) {
  const isSpaceDown = useRef(false);
  const showRemove = onRemove != null && closeable !== false;

  const classes = [
    'superui-tag',
    'superui-tag--sm',
    `superui-tag--${variant}`,
    clickable && !disabled && 'superui-tag--clickable',
    clickable && isChecked && 'superui-tag--checked',
    disabled && 'superui-tag--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {icon && (
        <span className="superui-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="superui-tag__label">{children}</span>
    </>
  );

  const removeButton = showRemove && (
    <Button
      kind="tertiary"
      size="compact"
      shape="square"
      className="superui-tag__remove"
      aria-label={typeof children === 'string' ? `Remove ${children}` : 'Remove'}
      onClick={onRemove}
      disabled={disabled}
      startEnhancer={<CloseIcon />}
    />
  );

  if (!clickable) {
    return (
      <span ref={ref} className={classes} {...rest} onClick={disabled ? undefined : onClick}>
        {content}
        {removeButton}
      </span>
    );
  }

  const { role = 'button', tabIndex, ...others } = rest;
  const checked = role === 'button' ? isChecked : Boolean(isChecked);
  const checkedProps = role in checkedAttribute ? { [checkedAttribute[role]]: checked } : {};

  /* A button can't hold another button. So with a close button, the label becomes a real
     button of its own, stretched over the whole tag, and the close button sits on top.
     What describes the control goes to that button. Clicks still arrive at the tag. */
  if (removeButton) {
    const entries = Object.entries(others);
    const describesControl = ([name]: [string, unknown]) => name.startsWith('aria-');
    const handleClick = (e: React.MouseEvent<HTMLSpanElement>) => {
      if ((e.target as Element).closest('.superui-tag__remove')) return;
      onClick?.(e);
    };

    return (
      <span
        ref={ref}
        className={classes}
        {...Object.fromEntries(entries.filter((entry) => !describesControl(entry)))}
        onClick={disabled ? undefined : handleClick}
      >
        <button
          type="button"
          className="superui-tag__action"
          role={role === 'button' ? undefined : role}
          tabIndex={tabIndex}
          disabled={disabled}
          {...checkedProps}
          {...Object.fromEntries(entries.filter(describesControl))}
        >
          {content}
        </button>
        {removeButton}
      </span>
    );
  }

  /* The tag stays a span, so refs and styles keep working. It takes the keys of a real
     button: Enter presses at once, Space when you let go. Both send a real click. */
  const isOwnKey = (e: React.KeyboardEvent<HTMLSpanElement>) =>
    !disabled && !e.defaultPrevented && e.target === e.currentTarget;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    others.onKeyDown?.(e);
    if (!isOwnKey(e)) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) e.currentTarget.click();
    } else if (e.key === ' ') {
      e.preventDefault(); /* Space would scroll the page. */
      isSpaceDown.current = true;
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    others.onKeyUp?.(e);
    if (e.key !== ' ') return;
    const wasDown = isSpaceDown.current;
    isSpaceDown.current = false;
    if (wasDown && isOwnKey(e)) e.currentTarget.click();
  };

  const handleBlur = (e: React.FocusEvent<HTMLSpanElement>) => {
    others.onBlur?.(e);
    isSpaceDown.current = false;
  };

  return (
    <span
      ref={ref}
      className={classes}
      role={role}
      tabIndex={disabled ? undefined : (tabIndex ?? 0)}
      aria-disabled={disabled || undefined}
      {...checkedProps}
      {...others}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={handleBlur}
    >
      {content}
    </span>
  );
});

export { Tag };
export default Tag;
