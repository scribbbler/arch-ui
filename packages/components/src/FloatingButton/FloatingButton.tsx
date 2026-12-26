import React, { forwardRef, type ElementType } from 'react';
import { Button, type BaseButtonProps } from '../Button';
import type { Accent } from '../Theme';
import './FloatingButton.css';

/* See decisions/0049-float-one-button-over-the-page.md. */

export type FloatingButtonKind = 'primary' | 'neutral' | 'accent';
export type FloatingButtonSize = 'mini' | 'compact' | 'default' | 'large' | 'xlarge';
export type FloatingButtonCorner = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start' | 'none';

export interface FloatingButtonProps
  extends Pick<BaseButtonProps, 'disabled' | 'isLoading' | 'type'>,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label' | 'disabled' | 'type'> {
  /** What the button does, such as "New booking". Always spoken, and written with `showLabel`. */
  label: string;
  /** The picture on the button. Leave it out only together with `showLabel`. */
  icon?: React.ReactNode;
  /** Writes the label beside the icon. */
  showLabel?: boolean;
  /**
   * 'primary' is black, or white in the dark theme. 'neutral' has the color of the page. 'accent'
   * follows the theme. Defaults to 'primary'.
   */
  kind?: FloatingButtonKind;
  /** With `kind="accent"`, another accent for this one button. */
  accent?: Accent;
  /** 40, 48, 56, 64 or 80px tall. Defaults to 'default', 56px. */
  size?: FloatingButtonSize;
  /** 'circle' rounds it fully, also with a label. Defaults to 'default'. */
  shape?: 'default' | 'circle';
  /** Lets the page, a map or a photo show through a little. The words stay readable on anything. */
  isSeeThrough?: boolean;
  /** Where it floats. 'none' leaves it where it is in the page. Defaults to 'bottom-end'. */
  corner?: FloatingButtonCorner;
  /**
   * What the corner belongs to. 'parent' is the nearest box with a position, such as a map.
   * Defaults to 'window'.
   */
  within?: 'window' | 'parent';
  /** The element or component to render. Use 'a' with `href` to go to another page. */
  as?: ElementType;
  /** For `as="a"`. */
  href?: string;
}

/**
 * FloatingButton
 *
 * One button that stays in reach while people scroll. Put it in the page before the content that
 * it adds to, because Tab reaches it there.
 *
 * @example
 * <FloatingButton icon={<AddIcon />} label="New booking" onClick={openForm} />
 * <FloatingButton icon={<AddIcon />} label="New booking" showLabel kind="accent" />
 * <FloatingButton icon={<LayersIcon />} label="Layers" kind="neutral" isSeeThrough within="parent" />
 */
export const FloatingButton = forwardRef<HTMLButtonElement, FloatingButtonProps>(function FloatingButton(
  {
    label,
    icon,
    showLabel = false,
    kind = 'primary',
    accent,
    size = 'default',
    shape = 'default',
    isSeeThrough = false,
    corner = 'bottom-end',
    within = 'window',
    className,
    ...rest
  },
  ref
) {
  const classes = [
    'superui-floating-button',
    `superui-floating-button--${kind}`,
    `superui-floating-button--${size}`,
    shape === 'circle' && 'superui-floating-button--circle',
    showLabel && 'superui-floating-button--with-label',
    isSeeThrough && 'superui-floating-button--see-through',
    corner !== 'none' && `superui-floating-button--corner superui-floating-button--${corner}`,
    corner !== 'none' && within === 'parent' && 'superui-floating-button--in-parent',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Button
      {...rest}
      ref={ref}
      kind="secondary"
      accent={kind === 'accent' ? accent : undefined}
      startEnhancer={icon}
      aria-label={showLabel ? undefined : label}
      className={classes}
    >
      {showLabel ? label : undefined}
    </Button>
  );
});

export default FloatingButton;
