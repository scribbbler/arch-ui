import React, { forwardRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import './Banner.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type BannerVariant = 'info' | 'success' | 'warning' | 'danger';

export interface BannerProps {
  /** Semantic variant controlling color. Defaults to 'info'. */
  variant?: BannerVariant;
  /** Banner content. Keep brief — one or two sentences. */
  children?: React.ReactNode;
  /** Text for an inline action button rendered alongside the message. */
  actionText?: string;
  /** Callback fired when the action button is clicked. */
  onAction?: () => void;
  /** When provided, a dismiss button is rendered. */
  onClose?: () => void;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Banner
 *
 * A full-width top-of-page announcement bar for site-wide or page-level status
 * messages. Uses role="alert" for danger/warning and role="status" for
 * success/info.
 *
 * @example
 * <Banner variant="warning" onClose={() => setVisible(false)}>
 *   Scheduled maintenance on Saturday 10 pm – 2 am UTC.
 * </Banner>
 */
const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(
  { variant = 'info', children, actionText, onAction, onClose, className },
  ref
) {
  const role =
    variant === 'danger' || variant === 'warning' ? 'alert' : 'status';

  const hasAction = Boolean(actionText && onAction);

  const classes = [
    'superui-banner',
    `superui-banner--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      <div className="superui-banner__message superui-banner__message--trailing-action">
        <span className="superui-banner__content">{children}</span>
      </div>
      {(hasAction || onClose) && (
        <div className="superui-banner__trailing">
          <div className="superui-banner__trailing-button">
            {hasAction && (
              <Button
                kind="tertiary"
                size="compact"
                className="superui-banner__action"
                onClick={onAction}
              >
                {actionText}
              </Button>
            )}
            {onClose && (
              <Button
                kind="tertiary"
                size="compact"
                shape="square"
                className="superui-banner__close"
                aria-label="Dismiss banner"
                onClick={onClose}
                startEnhancer={<CloseIcon size={16} />}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
});

export { Banner };
export default Banner;
