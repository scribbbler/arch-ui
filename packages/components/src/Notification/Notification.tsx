import React, { forwardRef } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { NOTIFICATION_WORDS } from './Notification.labels';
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
  info: <InfoIcon filled className="superui-notification__status-icon" />,
  success: <CheckCircleIcon filled className="superui-notification__status-icon" />,
  warning: <WarningIcon filled className="superui-notification__status-icon" />,
  error: <ErrorIcon filled className="superui-notification__status-icon" />,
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
  const words = useWords('notification', NOTIFICATION_WORDS);
  const showClose = closeable && onClose != null;
  const role =
    variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  const classes = [
    'superui-notification',
    `superui-notification--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      <span className="superui-notification__icon" aria-hidden="true">
        {defaultIcons[variant]}
      </span>
      <div className="superui-notification__body">
        {title && (
          <strong className="superui-notification__title">{title}</strong>
        )}
        {children && (
          <div className="superui-notification__content">{children}</div>
        )}
      </div>
      {showClose && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="superui-notification__close"
          aria-label={words.close}
          onClick={onClose}
          startEnhancer={<CloseIcon />}
        />
      )}
    </div>
  );
});

export { Notification };
export default Notification;
