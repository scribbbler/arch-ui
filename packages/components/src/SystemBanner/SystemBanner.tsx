import React, { forwardRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import './SystemBanner.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type SystemBannerVariant = 'info' | 'warning' | 'error';

export interface SystemBannerProps {
  /** Semantic variant controlling color and urgency. Defaults to 'info'. */
  variant?: SystemBannerVariant;
  /** Banner message content. */
  children?: React.ReactNode;
  /** Text for an inline action button. */
  actionLabel?: string;
  /** Callback fired when the action button is clicked. */
  onAction?: () => void;
  /** When provided, a dismiss button is rendered. */
  onClose?: () => void;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SystemBanner
 *
 * A full-width system-level banner at the top of the page for critical system
 * messages, maintenance notices, or service degradation alerts.
 *
 * @example
 * <SystemBanner variant="warning" actionLabel="Learn more" onAction={handleAction} onClose={handleClose}>
 *   Scheduled maintenance on Saturday 10 pm – 2 am UTC.
 * </SystemBanner>
 */
const SystemBanner = forwardRef<HTMLDivElement, SystemBannerProps>(function SystemBanner(
  { variant = 'info', children, actionLabel, onAction, onClose, className },
  ref
) {
  const role =
    variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  const classes = [
    'superui-system-banner',
    `superui-system-banner--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      <span className="superui-system-banner__content">{children}</span>
      {actionLabel && onAction && (
        <Button
          kind="tertiary"
          size="compact"
          className="superui-system-banner__action"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
      {onClose && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="superui-system-banner__close"
          aria-label="Dismiss system banner"
          onClick={onClose}
          startEnhancer={<CloseIcon size={16} />}
        />
      )}
    </div>
  );
});

export { SystemBanner };
export default SystemBanner;
