import React, { forwardRef } from 'react';
import { CancelIcon } from '@arch-ui/icons/CancelIcon';
import { CheckCircleIcon } from '@arch-ui/icons/CheckCircleIcon';
import { CloseIcon } from '@arch-ui/icons/CloseIcon';
import { InfoIcon } from '@arch-ui/icons/InfoIcon';
import { WarningIcon } from '@arch-ui/icons/WarningIcon';
import { Button } from '../Button';
import { useLocale } from '../Locale';
import './Notification.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type NotificationVariant = 'info' | 'success' | 'warning' | 'error';

export interface NotificationProps {
  /** Semantic variant controlling color and default icon. Defaults to 'info'. */
  variant?: NotificationVariant;
  /** Bold heading text for the notification. */
  title?: string;
  /** Body content of the notification. */
  children?: React.ReactNode;
  /** Whether the close button is visible. Defaults to false. */
  closeable?: boolean;
  /** Callback to dismiss the notification. */
  onClose?: () => void;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Default icons ──────────────────────────────────────────────────────────── */

const defaultIcons: Record<NotificationVariant, React.ReactNode> = {
  info: <InfoIcon filled size={16} />,
  success: <CheckCircleIcon filled size={16} />,
  warning: <WarningIcon filled size={16} />,
  error: <CancelIcon filled size={16} />,
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Notification
 *
 * An inline notification with icon, title, message, and optional close button.
 * Uses role="alert" for error/warning (assertive) and role="status" for
 * success/info (polite).
 *
 * @example
 * <Notification variant="success" title="Saved" closeable onClose={() => setVisible(false)}>
 *   Your changes have been saved successfully.
 * </Notification>
 */
const Notification = forwardRef<HTMLDivElement, NotificationProps>(function Notification(
  { variant = 'info', title, children, closeable = false, onClose, className },
  ref
) {
  const locale = useLocale();
  const showClose = closeable && onClose != null;
  const role =
    variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  const classes = [
    'arch-notification',
    `arch-notification--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      <span className="arch-notification__icon" aria-hidden="true">
        {defaultIcons[variant]}
      </span>
      <div className="arch-notification__body">
        {title && (
          <strong className="arch-notification__title">{title}</strong>
        )}
        {children && (
          <div className="arch-notification__content">{children}</div>
        )}
      </div>
      {showClose && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="arch-notification__close"
          aria-label={locale.notification.close}
          onClick={onClose}
          startEnhancer={<CloseIcon size={16} />}
        />
      )}
    </div>
  );
});

export { Notification };
export default Notification;
