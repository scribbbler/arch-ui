import React, { forwardRef } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { IllustrationSlot } from '../illustration-slot/IllustrationSlot';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AlertLabels } from './Alert.labels';
import './Alert.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  /** Semantic variant controlling color and default icon. Defaults to 'info'. */
  variant?: AlertVariant;
  /** 'strong' fills the message with its color, for one that people must not miss. Defaults to 'soft'. */
  emphasis?: 'soft' | 'strong';
  /** Bold heading text for the alert. */
  title?: string;
  /** Body content of the alert. */
  description?: React.ReactNode;
  /** Text for an action button. */
  actionText?: string;
  /** Callback fired when the action button is clicked. */
  onAction?: () => void;
  /** Text for a second action button. */
  secondaryActionText?: string;
  /** Callback fired when the second action button is clicked. */
  onSecondaryAction?: () => void;
  /** Where the actions go: under the text, or next to it. Defaults to 'below'. */
  actionPlacement?: 'beside' | 'below';
  /** Callback to dismiss the alert. When provided, a close button is rendered (unless closeable is false). */
  onClose?: () => void;
  /**
   * Whether the close button is visible. Defaults to true when onClose is provided.
   * Set to false to hide the close button even when onClose is provided.
   */
  closeable?: boolean;
  /**
   * Override the default variant icon. Pass null to suppress the icon entirely.
   * When undefined, the default icon for the variant is used.
   */
  icon?: React.ReactNode;
  /**
   * A badge illustration instead of the icon, such as one for the status: any SVG or image. It is
   * 40px, in the middle beside the text. On the strong look it keeps its own colors, and gets a
   * thin edge in the color of the text. It is decorative, unless it has an `alt` or `aria-label`.
   */
  illustration?: React.ReactNode;
  /** Your own words, for example in another language. */
  labels?: Partial<AlertLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Default icons ──────────────────────────────────────────────────────────── */

const defaultIcons: Record<AlertVariant, React.ReactNode> = {
  info: <InfoIcon filled className="superui-alert__status-icon" />,
  success: <CheckCircleIcon filled className="superui-alert__status-icon" />,
  warning: <WarningIcon filled className="superui-alert__status-icon" />,
  danger: <ErrorIcon filled className="superui-alert__status-icon" />,
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Alert
 *
 * An inline feedback message for communicating status or important context.
 * Uses role="alert" for danger/warning (assertive) and role="status" for
 * success/info (polite).
 *
 * @example
 * <Alert variant="success" title="Saved" description="Your changes have been saved." />
 * <Alert variant="danger" title="Your card was declined" description="Check the number, or use another card." onClose={() => setOpen(false)} />
 */
const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    variant = 'info',
    emphasis = 'soft',
    title,
    description,
    actionText,
    onAction,
    secondaryActionText,
    onSecondaryAction,
    actionPlacement = 'below',
    onClose,
    closeable,
    icon,
    illustration,
    labels,
    className,
  },
  ref
) {
  const showClose = onClose != null && closeable !== false;
  const mergedLabels = useWords('alert', DEFAULT_LABELS, labels);
  const role =
    variant === 'danger' || variant === 'warning' ? 'alert' : 'status';

  const resolvedIcon =
    icon === undefined ? defaultIcons[variant] : icon;

  const actions = [
    { text: actionText, onClick: onAction },
    { text: secondaryActionText, onClick: onSecondaryAction },
  ].filter(({ text, onClick }) => text && onClick);
  const actionGroup = actions.length > 0 && (
    <span className="superui-alert__actions">
      {actions.map(({ text, onClick }) => (
        <Button key={text} kind="tertiary" size="small" className="superui-alert__action" onClick={onClick}>
          {text}
        </Button>
      ))}
    </span>
  );

  const body = (
    <span className="superui-alert__body">
      {title && <strong className="superui-alert__title">{title}</strong>}
      {description && <span className="superui-alert__description">{description}</span>}
      {actionPlacement === 'below' && actionGroup}
    </span>
  );

  const classes = [
    'superui-alert',
    `superui-alert--${variant}`,
    emphasis === 'strong' && 'superui-alert--strong',
    illustration && 'superui-alert--illustrated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      {illustration && (
        <IllustrationSlot size="xsmall" hasEdge={emphasis === 'strong'}>{illustration}</IllustrationSlot>
      )}
      {!illustration && resolvedIcon !== null && (
        <span className="superui-alert__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      {actionGroup && actionPlacement === 'beside' ? (
        <span className="superui-alert__row">
          {body}
          {actionGroup}
        </span>
      ) : (
        body
      )}
      {showClose && (
        <Button
          kind="tertiary"
          size="small"
          shape="square"
          className="superui-alert__close"
          aria-label={mergedLabels.dismiss}
          onClick={onClose}
          startEnhancer={<CloseIcon />}
        />
      )}
    </div>
  );
});

export { Alert };
export type { AlertLabels } from './Alert.labels';
export { DEFAULT_LABELS as DEFAULT_ALERT_LABELS } from './Alert.labels';
export default Alert;
