import React, { forwardRef } from 'react';
import './ButtonDock.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type ButtonDockPosition = 'fixed' | 'sticky';

export interface ButtonDockProps {
  /** A short note or other content above the buttons, such as a price or a checkbox. */
  note?: React.ReactNode;
  /** Primary action button (typically a full-width Button). */
  primaryAction?: React.ReactNode;
  /** Secondary action button rendered below the primary action, or at the start when wide. */
  secondaryAction?: React.ReactNode;
  /** More secondary buttons, after `secondaryAction`. Together with the others, four at most. */
  moreActions?: React.ReactNode;
  /** Dismiss/cancel link rendered below the secondary action, or after it when wide. */
  dismissAction?: React.ReactNode;
  /**
   * 'sticky' stays at the bottom of the screen too, and leaves room for itself, so it never covers
   * the end of the page. Put it last in the page. 'fixed' lies over the page, which must leave room
   * for it. Defaults to 'fixed'.
   */
  position?: ButtonDockPosition;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ───────────────────────────────────────────────────────────────── */

/**
 * ButtonDock
 *
 * A fixed-position bottom action bar for primary and secondary actions.
 * Commonly used at the bottom of forms or pages to dock action buttons.
 * Stacks the actions, or puts them in a row when it has 600px or more inside its padding:
 * secondary and dismiss at the start, primary at the end.
 *
 * @example
 * <ButtonDock
 *   primaryAction={<Button kind="primary">Save</Button>}
 *   secondaryAction={<Button kind="secondary">Save Draft</Button>}
 *   dismissAction={<Link href="/cancel">Cancel</Link>}
 * />
 */
const ButtonDock = forwardRef<HTMLDivElement, ButtonDockProps>(
  function ButtonDock(
    {
      note,
      primaryAction,
      secondaryAction,
      moreActions,
      dismissAction,
      position = 'fixed',
      className,
    },
    ref
  ) {
    const classes = [
      'superui-button-dock',
      `superui-button-dock--${position}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={ref} className={classes}>
        {note && <div className="superui-button-dock__note">{note}</div>}
        <div className="superui-button-dock__actions">
          {primaryAction && (
            <div className="superui-button-dock__primary">{primaryAction}</div>
          )}
          {(secondaryAction || moreActions || dismissAction) && (
            <div className="superui-button-dock__action-group">
              {secondaryAction && (
                <div className="superui-button-dock__secondary">
                  {secondaryAction}
                </div>
              )}
              {moreActions && <div className="superui-button-dock__more">{moreActions}</div>}
              {dismissAction && (
                <div className="superui-button-dock__dismiss">{dismissAction}</div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
);

export { ButtonDock };
export default ButtonDock;
