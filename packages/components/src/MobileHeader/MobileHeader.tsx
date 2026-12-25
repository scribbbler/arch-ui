import React, { forwardRef } from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import './MobileHeader.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface MobileHeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** Title text displayed in the centre of the header. */
  title?: string;
  /** Callback fired when the back button is pressed. */
  onBack?: () => void;
  /** Accessible label for the back button. Defaults to 'Back'. */
  backLabel?: string;
  /** Icon rendered in the trailing action button. */
  actionIcon?: React.ReactNode;
  /** Callback fired when the action button is pressed. */
  onAction?: () => void;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * MobileHeader
 *
 * Mobile-optimised header with back button, title, and action area.
 *
 * @example
 * <MobileHeader
 *   title="Settings"
 *   onBack={() => history.back()}
 *   actionIcon={<MoreIcon />}
 *   onAction={() => openMenu()}
 * />
 */
const MobileHeader = forwardRef<HTMLElement, MobileHeaderProps>(
  function MobileHeader(
    {
      title,
      onBack,
      backLabel = 'Back',
      actionIcon,
      onAction,
      className,
      ...rest
    },
    ref
  ) {
    const classes = ['superui-mobile-header', className].filter(Boolean).join(' ');

    return (
      <header ref={ref} className={classes} {...rest}>
        <div className="superui-mobile-header__start">
          {onBack && (
            <button
              type="button"
              className="superui-mobile-header__back"
              onClick={onBack}
              aria-label={backLabel}
            >
              <ArrowBackIcon className="superui-mobile-header__back-arrow" />
            </button>
          )}
        </div>

        {title && (
          <h1 className="superui-mobile-header__title">{title}</h1>
        )}

        <div className="superui-mobile-header__end">
          {actionIcon && onAction && (
            <button
              type="button"
              className="superui-mobile-header__action"
              onClick={onAction}
            >
              {actionIcon}
            </button>
          )}
        </div>
      </header>
    );
  }
);

export { MobileHeader };
export default MobileHeader;
