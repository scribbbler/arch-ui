import React, { forwardRef } from 'react';
import './Icon.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type IconSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

export interface IconProps {
  /** Controls the rendered size of the icon. Defaults to 'medium'. */
  size?: IconSize;
  /**
   * The name of a color token without '--', such as 'color-text-danger'. Defaults to the color
   * of the text around it. Anything else, such as a hex value, does nothing.
   */
  color?: string;
  /** Accessible label. When provided, the icon is announced by screen readers. */
  title?: string;
  /** The SVG element to render inside the icon wrapper. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Icon ───────────────────────────────────────────────────────────────────── */

/**
 * Icon
 *
 * A generic icon wrapper that sizes and colors SVG icons consistently.
 *
 * @example
 * <Icon size="medium" color="color-text-default" title="Search">
 *   <svg>...</svg>
 * </Icon>
 *
 * @example
 * // Decorative icon (hidden from assistive technology)
 * <Icon size="small">
 *   <svg>...</svg>
 * </Icon>
 */
const Icon = forwardRef<HTMLSpanElement, IconProps>(
  function Icon({ size = 'medium', color, title, children, className }, ref) {
    const classes = [
      'superui-icon',
      `superui-icon--${size}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const style = color
      ? ({ '--superui-icon-color': `var(--${color})` } as React.CSSProperties)
      : undefined;

    const isDecorative = !title;

    return (
      <span
        ref={ref}
        className={classes}
        style={style}
        role={isDecorative ? 'presentation' : 'img'}
        aria-label={title}
        aria-hidden={isDecorative ? true : undefined}
      >
        {children}
      </span>
    );
  },
);

Icon.displayName = 'Icon';

export { Icon };
export default Icon;
