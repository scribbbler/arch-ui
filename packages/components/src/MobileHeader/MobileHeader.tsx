import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { useWords } from '../Locale/useWords';
import { MOBILE_HEADER_WORDS } from './MobileHeader.labels';
import '../page-styles/pageStyles.css';
import './MobileHeader.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface MobileHeaderAction {
  /** Names the action. Without an icon, it is also the word people see. */
  label: string;
  /** An icon, shown instead of the word. */
  icon?: React.ReactNode;
  /** Called when people press it. */
  onClick: () => void;
  /** When true, people can't press it. */
  disabled?: boolean;
}

export interface MobileHeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** Title text. It stands after the back button, or in the middle of a floating header. */
  title?: string;
  /** Callback fired when the back button is pressed. */
  onBack?: () => void;
  /** Accessible label for the back button. Defaults to 'Back'. */
  backLabel?: string;
  /** Icon rendered in the trailing action button. */
  actionIcon?: React.ReactNode;
  /** Callback fired when the action button is pressed. */
  onAction?: () => void;
  /** Names the action of `actionIcon`, for screen readers. */
  actionLabel?: string;
  /** Actions at the end, as icons or as words. Two at most, because all of them are drawn. They come after `actionIcon`. */
  actions?: MobileHeaderAction[];
  /**
   * 'large' shows the title under the buttons. It goes into the bar when people scroll, and
   * the bar then stays at the top. Defaults to 'small'.
   */
  titleSize?: 'small' | 'large';
  /** The level of the title for screen readers, from 1 to 6. Its look stays the same. Defaults to 1. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** When true, it lies over a map or a photo. The page shows through between the buttons. Defaults to false. */
  isFloating?: boolean;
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
      backLabel,
      actionIcon,
      onAction,
      actionLabel,
      actions = [],
      titleSize = 'small',
      level = 1,
      isFloating = false,
      className,
      ...rest
    },
    ref
  ) {
    const { back } = useWords('mobileHeader', MOBILE_HEADER_WORDS, { back: backLabel });
    const Title = `h${level}` as const;
    const isLarge = titleSize === 'large' && !isFloating;
    const classes = [
      'superui-mobile-header',
      isLarge && 'superui-mobile-header--large',
      isFloating && 'superui-mobile-header--floating',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    /* The stylesheet moves the bar over the large title. The small one shows once it is covered. */
    const barRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const [isCovered, setIsCovered] = useState(false);
    useEffect(() => {
      if (!isLarge) return;
      const check = () => {
        const bar = barRef.current?.getBoundingClientRect();
        const heading = titleRef.current?.getBoundingClientRect();
        if (bar && heading) setIsCovered(bar.height > 0 && heading.top + heading.height / 2 < bar.bottom);
      };
      check();
      document.addEventListener('scroll', check, { capture: true, passive: true });
      return () => document.removeEventListener('scroll', check, { capture: true });
    }, [isLarge]);

    const start = (
      <div className={`superui-mobile-header__start${onBack ? '' : ' superui-mobile-header__start--empty'}`}>
        {onBack && (
          <button
            type="button"
            className="superui-mobile-header__back"
            onClick={onBack}
            aria-label={back}
          >
            <ArrowBackIcon className="superui-mobile-header__back-arrow" />
          </button>
        )}
      </div>
    );

    const end = (
      <div className="superui-mobile-header__end">
        {actionIcon && onAction && (
          <button
            type="button"
            className="superui-mobile-header__action"
            onClick={onAction}
            aria-label={actionLabel}
          >
            {actionIcon}
          </button>
        )}
        {actions.map(({ label, icon, onClick, disabled }) => (
          <button
            key={label}
            type="button"
            className={`superui-mobile-header__action${icon ? '' : ' superui-mobile-header__action--word'}`}
            onClick={onClick}
            disabled={disabled}
            aria-label={icon ? label : undefined}
          >
            {icon ?? label}
          </button>
        ))}
      </div>
    );

    if (isLarge) {
      return (
        <header ref={ref} className={classes} {...rest}>
          <div ref={barRef} className="superui-mobile-header__bar">
            {start}
            {/* The heading is the one below, so this copy is only to look at. */}
            <span
              className={`superui-mobile-header__title superui-mobile-header__title--copy${isCovered ? ' superui-mobile-header__title--shown' : ''}`}
              aria-hidden="true"
            >
              {title}
            </span>
            {end}
          </div>
          {title && (
            <Title ref={titleRef} className="superui-mobile-header__title superui-mobile-header__title--expanded">
              {title}
            </Title>
          )}
        </header>
      );
    }

    return (
      <header ref={ref} className={classes} {...rest}>
        {start}
        {title && <Title className="superui-mobile-header__title">{title}</Title>}
        {end}
      </header>
    );
  }
);

export { MobileHeader };
export default MobileHeader;
