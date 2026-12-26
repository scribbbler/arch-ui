import React, { forwardRef, useRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import { getOwnColorStyle, OWN_COLORS_CLASS, OWN_COLORS_PRESSABLE_CLASS, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type TagLabels } from './Tag.labels';
import './Tag.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TagVariant = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';

export type TagSize = 'xsmall' | 'small' | 'medium' | 'large';
export type TagEmphasis = 'soft' | 'strong';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Colour palette variant. Defaults to 'neutral'. */
  variant?: TagVariant;
  /** Height: 20, 24, 32 or 40px. Defaults to 'small'. */
  size?: TagSize;
  /**
   * 'soft' is a light fill, 'strong' a dark one. Without it, 'primary' is strong and the rest
   * are soft.
   */
  emphasis?: TagEmphasis;
  /** Your own background and text color, instead of those of `variant`. */
  colors?: OwnColors;
  /** Replaces the built-in words. */
  labels?: Partial<TagLabels>;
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
  /** An icon or a small picture after the label. Hidden from screen readers, like `icon`. */
  endIcon?: React.ReactNode;
  /**
   * For a tag on a photo or a map: a solid fill and a shadow, so it stands out on any picture.
   * Defaults to false.
   */
  isOnPhoto?: boolean;
  /** The longest the tag gets, such as '12rem'. Longer words end in dots. */
  maxWidth?: string;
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

const sizeClass: Record<TagSize, string> = { xsmall: 'xs', small: 'sm', medium: 'md', large: 'lg' };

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
    size = 'small',
    emphasis,
    colors,
    labels,
    style,
    onRemove,
    closeable,
    clickable = false,
    isChecked,
    disabled = false,
    icon,
    endIcon,
    isOnPhoto = false,
    maxWidth,
    children,
    className,
    onClick,
    ...rest
  },
  ref
) {
  const isSpaceDown = useRef(false);
  const rootRef = useOwnColorCheck('Tag', colors, ref);
  const { remove } = useWords('tag', DEFAULT_LABELS, labels);
  const showRemove = onRemove != null && closeable !== false;

  const classes = [
    'superui-tag',
    `superui-tag--${sizeClass[size]}`,
    `superui-tag--${variant}`,
    emphasis && !colors && `superui-tag--${emphasis}`,
    colors && (clickable ? OWN_COLORS_PRESSABLE_CLASS : OWN_COLORS_CLASS),
    colors && 'superui-tag--own-colors',
    clickable && !disabled && 'superui-tag--clickable',
    clickable && isChecked && 'superui-tag--checked',
    isOnPhoto && 'superui-tag--on-photo',
    disabled && 'superui-tag--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const rootStyle = getOwnColorStyle(
    colors,
    maxWidth === undefined
      ? style
      : ({ '--superui-tag-max-width': maxWidth, ...style } as React.CSSProperties)
  );

  const content = (
    <>
      {icon && (
        <span className="superui-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span
        className="superui-tag__label"
        /* The whole text for people who point at it. Screen readers read it all anyway. */
        title={maxWidth !== undefined && typeof children === 'string' ? children : undefined}
      >
        {children}
      </span>
      {endIcon && (
        <span className="superui-tag__icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </>
  );

  const removeButton = showRemove && (
    <Button
      kind="tertiary"
      size="compact"
      shape="square"
      className="superui-tag__remove"
      aria-label={remove(typeof children === 'string' ? children : '')}
      onClick={onRemove}
      disabled={disabled}
      startEnhancer={<CloseIcon />}
    />
  );

  if (!clickable) {
    return (
      <span ref={rootRef} className={classes} style={rootStyle} {...rest} onClick={disabled ? undefined : onClick}>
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
        ref={rootRef}
        className={classes}
        style={rootStyle}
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
      ref={rootRef}
      className={classes}
      style={rootStyle}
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
