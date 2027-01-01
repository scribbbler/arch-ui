import React, {
  createContext,
  forwardRef,
  useContext,
  useImperativeHandle,
} from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { LoadingMark } from '../autoClose/LoadingMark';
import { useAutoClose } from '../autoClose/useAutoClose';
import { useMessageStack, type MessageHandle } from '../autoClose/useMessageStack';
import { Portal } from '../Portal';
import { useWords } from '../Locale/useWords';
import { DEFAULT_SNACKBAR_PROVIDER_LABELS, type SnackbarProviderLabels } from './Snackbar.labels';
import './Snackbar.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type SnackbarVariant = 'default' | 'success' | 'warning' | 'error';
export type SnackbarPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface SnackbarOptions {
  /** The notification message text. */
  message: string;
  /** Text for an optional action button. */
  actionLabel?: string;
  /** Callback fired when the action button is clicked. */
  onAction?: () => void;
  /** Visual and semantic variant. Defaults to 'default'. */
  variant?: SnackbarVariant;
  /**
   * Override the icon of the variant. Pass null to hide it.
   * The 'default' variant has no icon of its own.
   */
  icon?: React.ReactNode;
  /**
   * When true, shows a turning ring instead of the icon, and the snackbar stays open. Set it
   * to false when the work is done.
   */
  isLoading?: boolean;
  /** How far the work is, from 0 to 100, when you know. Fills the ring of isLoading. */
  progress?: number;
  /**
   * Auto-dismiss delay in milliseconds. Pass 0 to keep it open.
   * Defaults to 5000, or to 0 while isLoading.
   */
  autoHideDuration?: number;
}

export interface SnackbarItem extends SnackbarOptions {
  id: string;
}

export interface SnackbarProps extends SnackbarOptions {
  /** Called when the snackbar is dismissed. */
  onClose: () => void;
  /** When true, it closes with its animation, and then calls onClose. Defaults to false. */
  isClosing?: boolean;
  /** Additional CSS class names. */
  className?: string;
}

export interface SnackbarProviderProps {
  /** App content to wrap. */
  children: React.ReactNode;
  /** Where the snackbars show. Defaults to 'bottom-center'. */
  position?: SnackbarPosition;
  /** Words to translate or change. */
  labels?: Partial<SnackbarProviderLabels>;
}

/* ─── Context ────────────────────────────────────────────────────────────────── */

/** What `snackbar()` gives back, to change or close the snackbar later. */
export type SnackbarHandle = MessageHandle<SnackbarOptions>;

interface SnackbarContextValue {
  snackbar: (options: SnackbarOptions) => SnackbarHandle;
}

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

/* ─── Default icons ──────────────────────────────────────────────────────────── */

const defaultIcons: Record<SnackbarVariant, React.ReactNode> = {
  default: null,
  success: <CheckCircleIcon filled className="superui-snackbar__status-icon" />,
  warning: <WarningIcon filled className="superui-snackbar__status-icon" />,
  error: <ErrorIcon filled className="superui-snackbar__status-icon" />,
};

/* ─── Snackbar item component ───────────────────────────────────────────────── */

/**
 * Snackbar
 *
 * A brief auto-dismissing notification bar at the bottom of the screen.
 * Typically created imperatively via the useSnackbar hook.
 */
const Snackbar = forwardRef<HTMLDivElement, SnackbarProps>(function Snackbar(
  {
    message,
    actionLabel,
    onAction,
    variant = 'default',
    icon,
    isLoading = false,
    progress,
    autoHideDuration = isLoading ? 0 : 5000,
    onClose,
    isClosing = false,
    className,
  },
  ref
) {
  const { elementRef, isExiting, pauseHandlers } = useAutoClose<HTMLDivElement>({
    duration: autoHideDuration,
    content: [message, variant, isLoading].join('|'),
    canPause: true,
    isClosing,
    onClose,
  });
  useImperativeHandle(ref, () => elementRef.current as HTMLDivElement);

  const ariaLive = variant === 'error' ? 'assertive' : 'polite';

  const ownIcon = icon === undefined ? defaultIcons[variant] : icon;
  const resolvedIcon = isLoading ? <LoadingMark progress={progress} /> : ownIcon;

  const classes = [
    'superui-snackbar',
    `superui-snackbar--${variant}`,
    isExiting && 'superui-snackbar--exiting',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={elementRef}
      className={classes}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={ariaLive}
      aria-atomic="true"
      {...pauseHandlers}
    >
      {resolvedIcon !== null && (
        <span className="superui-snackbar__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <span className="superui-snackbar__message">{message}</span>
      {actionLabel && onAction && (
        <Button
          kind="tertiary"
          size="small"
          className="superui-snackbar__action"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
});

/** One at a time. See decisions/0065-messages-wait-for-a-place.md. */
const LINE = {
  most: 1,
  isError: ({ variant }: SnackbarOptions) => variant === 'error',
  staysOpen: ({ isLoading, autoHideDuration }: SnackbarOptions) => autoHideDuration === 0 || (isLoading === true && autoHideDuration === undefined),
};

/* ─── SnackbarProvider ──────────────────────────────────────────────────────── */

/**
 * SnackbarProvider
 *
 * Place once at the root of your application. Provides the useSnackbar hook
 * and renders a portal-mounted snackbar region, at the bottom of the screen by default.
 * It shows one snackbar at a time. The next one waits, and then gets its full time. An error goes
 * before the others that wait.
 *
 * @example
 * <SnackbarProvider>
 *   <App />
 * </SnackbarProvider>
 */
function SnackbarProvider({ children, position = 'bottom-center', labels }: SnackbarProviderProps) {
  const { items: snackbars, add: addSnackbar, remove: removeSnackbar } =
    useMessageStack<SnackbarOptions>('snackbar', LINE);
  const { notifications } = useWords('snackbar', DEFAULT_SNACKBAR_PROVIDER_LABELS, labels);
  /* The two in the middle have the short names in the stylesheet. */
  const place = position.replace('-center', '');

  return (
    <SnackbarContext.Provider value={{ snackbar: addSnackbar }}>
      {children}
      <Portal>
        {/* A part of the page only while it has something to say, so that nobody finds an empty one. */}
        <div
          role={snackbars.length ? 'region' : undefined}
          className={`superui-snackbar-container superui-snackbar-container--${place}`}
          aria-label={snackbars.length ? notifications : undefined}
        >
          {snackbars.map((item) => (
            <Snackbar
              key={item.id}
              message={item.message}
              actionLabel={item.actionLabel}
              onAction={item.onAction}
              variant={item.variant}
              icon={item.icon}
              isLoading={item.isLoading}
              progress={item.progress}
              autoHideDuration={item.autoHideDuration}
              isClosing={item.isClosing}
              onClose={() => removeSnackbar(item.id)}
            />
          ))}
        </div>
      </Portal>
    </SnackbarContext.Provider>
  );
}

/* ─── useSnackbar ───────────────────────────────────────────────────────────── */

/**
 * useSnackbar
 *
 * Returns { snackbar } for imperatively adding snackbar notifications. Must be
 * used inside a SnackbarProvider.
 *
 * @example
 * const { snackbar } = useSnackbar();
 * snackbar({ message: 'Item deleted', actionLabel: 'Undo', onAction: handleUndo });
 */
function useSnackbar(): SnackbarContextValue {
  const ctx = useContext(SnackbarContext);
  if (ctx === null) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return ctx;
}

export { Snackbar, SnackbarProvider, useSnackbar };
export default Snackbar;
