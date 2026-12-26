import React, { forwardRef } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type SystemBannerLabels } from './SystemBanner.labels';
import '../page-styles/pageStyles.css';
import './SystemBanner.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type SystemBannerVariant = 'info' | 'success' | 'warning' | 'error';

export interface SystemBannerProps {
  /** Semantic variant controlling color and urgency. Defaults to 'info'. */
  variant?: SystemBannerVariant;
  /** 'strong' fills the message with its color, for one that people must not miss. Defaults to 'soft'. */
  emphasis?: 'soft' | 'strong';
  /**
   * An icon at the start. Pass true for the icon of the variant, or an icon of your own.
   * Defaults to none.
   */
  icon?: React.ReactNode;
  /** Banner message content. */
  children?: React.ReactNode;
  /** Text for an inline action button. */
  actionLabel?: string;
  /** Callback fired when the action button is clicked. */
  onAction?: () => void;
  /** Text for a second action button. */
  secondaryActionLabel?: string;
  /** Callback fired when the second action button is clicked. */
  onSecondaryAction?: () => void;
  /** Makes the whole banner a link to this address. */
  href?: string;
  /** Makes the whole banner a button. With `href`, it is called when people follow the link. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** When provided, a dismiss button is rendered. */
  onClose?: () => void;
  /** Words to translate or change. */
  labels?: Partial<SystemBannerLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Default icons ──────────────────────────────────────────────────────────── */

const defaultIcons: Record<SystemBannerVariant, React.ReactNode> = {
  info: <InfoIcon filled className="superui-system-banner__status-icon" />,
  success: <CheckCircleIcon filled className="superui-system-banner__status-icon" />,
  warning: <WarningIcon filled className="superui-system-banner__status-icon" />,
  error: <ErrorIcon filled className="superui-system-banner__status-icon" />,
};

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
  {
    variant = 'info',
    emphasis = 'soft',
    icon,
    children,
    actionLabel,
    onAction,
    secondaryActionLabel,
    onSecondaryAction,
    href,
    onClick,
    onClose,
    labels,
    className,
  },
  ref
) {
  const role =
    variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  const words = useWords('systemBanner', DEFAULT_LABELS, labels);
  const resolvedIcon = icon === true ? defaultIcons[variant] : icon;
  const actions = [
    { text: actionLabel, onAction },
    { text: secondaryActionLabel, onAction: onSecondaryAction },
  ].filter((action) => action.text && action.onAction);

  const actionButtons = actions.map((action) => (
    <Button
      key={action.text}
      kind="tertiary"
      size="compact"
      className="superui-system-banner__action"
      onClick={action.onAction}
    >
      {action.text}
    </Button>
  ));

  const classes = [
    'superui-system-banner',
    `superui-system-banner--${variant}`,
    emphasis === 'strong' && 'superui-system-banner--strong',
    (href || onClick) && 'superui-system-banner--pressable',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      {resolvedIcon && (
        <span className="superui-system-banner__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <span className="superui-system-banner__content">
        {/* The message is the link or the button. The stylesheet lets it cover the banner. */}
        {href ? (
          <a className="superui-system-banner__press" href={href} onClick={onClick}>
            {children}
          </a>
        ) : onClick ? (
          <button type="button" className="superui-system-banner__press" onClick={onClick}>
            {children}
          </button>
        ) : (
          children
        )}
      </span>
      {/* With these buttons the text has little room on a phone, so there they go under it. */}
      {actions.length > 1 || (actions.length > 0 && onClose) ? (
        <span className="superui-system-banner__actions">{actionButtons}</span>
      ) : (
        actionButtons
      )}
      {onClose && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="superui-system-banner__close"
          aria-label={words.dismiss}
          onClick={onClose}
          startEnhancer={<CloseIcon />}
        />
      )}
    </div>
  );
});

export { SystemBanner };
export type { SystemBannerLabels } from './SystemBanner.labels';
export { DEFAULT_LABELS as DEFAULT_SYSTEM_BANNER_LABELS } from './SystemBanner.labels';
export default SystemBanner;
