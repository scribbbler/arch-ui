import React, { forwardRef } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { IllustrationSlot } from '../illustration-slot/IllustrationSlot';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type BannerLabels } from './Banner.labels';
import './Banner.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type BannerVariant = 'info' | 'success' | 'warning' | 'danger';

export interface BannerProps {
  /** Semantic variant controlling color and default icon. Defaults to 'info'. */
  variant?: BannerVariant;
  /** 'strong' fills the message with its color, for one that people must not miss. Defaults to 'soft'. */
  emphasis?: 'soft' | 'strong';
  /** Bold line above the text. */
  title?: string;
  /** Banner content. Keep brief — one or two sentences. */
  children?: React.ReactNode;
  /**
   * Override the default variant icon. Pass null to hide the icon.
   * When undefined, the default icon for the variant is used.
   */
  icon?: React.ReactNode;
  /**
   * A badge illustration instead of the icon, such as one for the status: any SVG or image. It is
   * 40px, in the middle beside the text. On the strong look it keeps its own colors, and gets a
   * thin edge in the color of the text. It is decorative, unless it has an `alt` or `aria-label`.
   */
  illustration?: React.ReactNode;
  /** A small picture at the start, instead of the icon. An <img> needs an `alt`. */
  picture?: React.ReactNode;
  /** Text for an inline action button rendered alongside the message. */
  actionText?: string;
  /** Callback fired when the action button is clicked. */
  onAction?: () => void;
  /** Text for a second action button. */
  secondaryActionText?: string;
  /** Callback fired when the second action button is clicked. */
  onSecondaryAction?: () => void;
  /** Where the actions go: next to the text, or under it. A narrow banner has them under it. Defaults to 'beside'. */
  actionPlacement?: 'beside' | 'below';
  /** When provided, a dismiss button is rendered. */
  onClose?: () => void;
  /** Words to translate or change. */
  labels?: Partial<BannerLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Default icons ──────────────────────────────────────────────────────────── */

const defaultIcons: Record<BannerVariant, React.ReactNode> = {
  info: <InfoIcon filled className="superui-banner__status-icon" />,
  success: <CheckCircleIcon filled className="superui-banner__status-icon" />,
  warning: <WarningIcon filled className="superui-banner__status-icon" />,
  danger: <ErrorIcon filled className="superui-banner__status-icon" />,
};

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
  {
    variant = 'info',
    emphasis = 'soft',
    title,
    children,
    icon,
    illustration,
    picture,
    actionText,
    onAction,
    secondaryActionText,
    onSecondaryAction,
    actionPlacement = 'beside',
    onClose,
    labels,
    className,
  },
  ref
) {
  const role =
    variant === 'danger' || variant === 'warning' ? 'alert' : 'status';

  const resolvedIcon = icon === undefined ? defaultIcons[variant] : icon;
  const words = useWords('banner', DEFAULT_LABELS, labels);
  const actions = [
    { text: actionText, onClick: onAction },
    { text: secondaryActionText, onClick: onSecondaryAction },
  ].filter(({ text, onClick }) => text && onClick);
  const actionButtons = actions.map(({ text, onClick }) => (
    <Button key={text} kind="tertiary" size="small" className="superui-banner__action" onClick={onClick}>
      {text}
    </Button>
  ));
  const hasActionsBeside = actions.length > 0 && actionPlacement === 'beside';
  const hasActionsBelow = actions.length > 0 && actionPlacement === 'below';

  const message = (
    <div className="superui-banner__message">
      {title && <strong className="superui-banner__title">{title}</strong>}
      <span className="superui-banner__content">{children}</span>
      {hasActionsBelow && <div className="superui-banner__actions">{actionButtons}</div>}
    </div>
  );

  const classes = [
    'superui-banner',
    `superui-banner--${variant}`,
    emphasis === 'strong' && 'superui-banner--strong',
    illustration && !picture && 'superui-banner--illustrated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role={role} className={classes}>
      {picture && <div className="superui-banner__picture">{picture}</div>}
      {!picture && illustration && (
        <IllustrationSlot size="xsmall" hasEdge={emphasis === 'strong'} className="superui-banner__illustration">
          {illustration}
        </IllustrationSlot>
      )}
      {!picture && !illustration && resolvedIcon !== null && (
        <span className="superui-banner__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      {hasActionsBeside ? (
        <div className="superui-banner__row">
          {message}
          <div className="superui-banner__beside">{actionButtons}</div>
        </div>
      ) : (
        message
      )}
      {onClose && (
        <div className="superui-banner__trailing">
          <div className="superui-banner__trailing-button">
            <Button
              kind="tertiary"
              size="small"
              shape="square"
              className="superui-banner__close"
              aria-label={words.dismiss}
              onClick={onClose}
              startEnhancer={<CloseIcon />}
            />
          </div>
        </div>
      )}
    </div>
  );
});

export { Banner };
export type { BannerLabels } from './Banner.labels';
export { DEFAULT_LABELS as DEFAULT_BANNER_LABELS } from './Banner.labels';
export default Banner;
