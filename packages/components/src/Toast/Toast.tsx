import React, {
  createContext,
  forwardRef,
  useContext,
  useImperativeHandle,
} from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { LoadingMark } from '../autoClose/LoadingMark';
import { useAutoClose } from '../autoClose/useAutoClose';
import { useMessageStack, type MessageHandle } from '../autoClose/useMessageStack';
import { Portal } from '../Portal';
import { useWords } from '../Locale/useWords';
import {
  DEFAULT_TOAST_LABELS,
  DEFAULT_PROVIDER_LABELS,
  type ToastLabels,
  type ToastProviderLabels,
} from './Toast.labels';
import './Toast.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ToastVariant = 'default' | 'success' | 'warning' | 'danger';
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToastOptions {
  /** Bold notification heading. */
  title: string;
  /** Optional supporting text. */
  description?: string;
  /** Visual/semantic variant. Defaults to 'default'. */
  variant?: ToastVariant;
  /**
   * Override the icon of the variant. Pass null to hide it.
   * The 'default' variant has no icon of its own.
   */
  icon?: React.ReactNode;
  /**
   * When true, shows a turning ring instead of the icon, and the toast stays open. Set it to
   * false when the work is done.
   */
  isLoading?: boolean;
  /** How far the work is, from 0 to 100, when you know. Fills the ring of isLoading. */
  progress?: number;
  /**
   * Auto-dismiss delay in milliseconds. Pass 0 for persistent toast.
   * Defaults to 5000, or to 0 while isLoading.
   */
  duration?: number;
  /** Whether the close button is visible. Defaults to true. */
  closeable?: boolean;
}

export interface ToastItem extends ToastOptions {
  id: string;
}

export interface ToastProps extends ToastOptions {
  /** Called when the toast is dismissed. */
  onClose: () => void;
  /**
   * Whether to pause the auto-dismiss timer while the mouse is over it, or the keyboard is
   * in it. Defaults to true.
   */
  pauseOnHover?: boolean;
  /** When true, it closes with its animation, and then calls onClose. Defaults to false. */
  isClosing?: boolean;
  /** Your own words, for example in another language. */
  labels?: Partial<ToastLabels>;
  /** Additional CSS class names. */
  className?: string;
}

export interface ToastProviderProps {
  /** Stack position on screen. Defaults to 'top-right'. */
  position?: ToastPosition;
  /** Your own words, for example in another language. */
  labels?: Partial<ToastProviderLabels>;
  /** App content to wrap. */
  children: React.ReactNode;
}

/* ─── Context ────────────────────────────────────────────────────────────────── */

/** What `toast()` gives back, to change or close the toast later. */
export type ToastHandle = MessageHandle<ToastOptions>;

interface ToastContextValue {
  toast: (options: ToastOptions) => ToastHandle;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/* ─── Default icons ──────────────────────────────────────────────────────────── */

const defaultIcons: Record<ToastVariant, React.ReactNode> = {
  default: null,
  success: <CheckCircleIcon filled className="superui-toast__status-icon" />,
  warning: <WarningIcon filled className="superui-toast__status-icon" />,
  danger: <ErrorIcon filled className="superui-toast__status-icon" />,
};

/* ─── ToastItem component ────────────────────────────────────────────────────── */

/**
 * Toast
 *
 * An individual toast notification. Typically created imperatively via the
 * useToast hook rather than rendered directly.
 */
const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    variant = 'default',
    title,
    description,
    icon,
    isLoading = false,
    progress,
    duration = isLoading ? 0 : 5000,
    closeable = true,
    pauseOnHover = true,
    isClosing = false,
    onClose,
    labels,
    className,
  },
  ref
) {
  const mergedLabels = useWords('toast', DEFAULT_TOAST_LABELS, labels);
  const { elementRef, isExiting, dismiss, pauseHandlers } = useAutoClose<HTMLDivElement>({
    duration,
    content: [title, description, variant, isLoading].join('|'),
    canPause: pauseOnHover,
    isClosing,
    onClose,
  });
  useImperativeHandle(ref, () => elementRef.current as HTMLDivElement);

  const ariaLive = variant === 'danger' ? 'assertive' : 'polite';

  const ownIcon = icon === undefined ? defaultIcons[variant] : icon;
  const resolvedIcon = isLoading ? <LoadingMark progress={progress} /> : ownIcon;

  const classes = [
    'superui-toast',
    `superui-toast--${variant}`,
    isExiting && 'superui-toast--exiting',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={elementRef}
      className={classes}
      role={variant === 'danger' ? 'alert' : 'status'}
      aria-live={ariaLive}
      aria-atomic="true"
      {...pauseHandlers}
    >
      {resolvedIcon !== null && (
        <span className="superui-toast__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <span className="superui-toast__body">
        <strong className="superui-toast__title">{title}</strong>
        {description && (
          <span className="superui-toast__description">{description}</span>
        )}
      </span>
      {closeable && (
        <Button
          kind="tertiary"
          size="small"
          shape="square"
          className="superui-toast__close"
          aria-label={mergedLabels.dismiss}
          onClick={dismiss}
          startEnhancer={<CloseIcon />}
        />
      )}
    </div>
  );
});

/** Three at a time. See decisions/0065-messages-wait-for-a-place.md. */
const LINE = {
  most: 3,
  isError: ({ variant }: ToastOptions) => variant === 'danger',
  staysOpen: ({ isLoading, duration }: ToastOptions) => duration === 0 || (isLoading === true && duration === undefined),
};

/* ─── ToastProvider ──────────────────────────────────────────────────────────── */

/**
 * ToastProvider
 *
 * Place once at the root of your application. Provides the useToast hook and
 * renders a portal-mounted toast stack. It shows three toasts at most. The next one waits, and
 * then gets its full time. An error goes before the others that wait.
 *
 * @example
 * <ToastProvider position="top-right">
 *   <App />
 * </ToastProvider>
 */
function ToastProvider({ position = 'top-right', labels, children }: ToastProviderProps) {
  const mergedProviderLabels = useWords('toast', DEFAULT_PROVIDER_LABELS, labels);
  const { items: toasts, add: addToast, remove: removeToast } = useMessageStack<ToastOptions>('toast', LINE);

  const containerClasses = [
    'superui-toast-container',
    `superui-toast-container--${position}`,
  ].join(' ');

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <Portal>
        {/* A part of the page only while it has something to say, so that nobody finds an empty one. */}
        <div
          role={toasts.length ? 'region' : undefined}
          className={containerClasses}
          aria-label={toasts.length ? mergedProviderLabels.notifications : undefined}
        >
          {toasts.map((item) => (
            <Toast
              key={item.id}
              variant={item.variant}
              title={item.title}
              description={item.description}
              icon={item.icon}
              isLoading={item.isLoading}
              progress={item.progress}
              duration={item.duration}
              closeable={item.closeable}
              isClosing={item.isClosing}
              onClose={() => removeToast(item.id)}
            />
          ))}
        </div>
      </Portal>
    </ToastContext.Provider>
  );
}

/* ─── useToast ───────────────────────────────────────────────────────────────── */

/**
 * useToast
 *
 * Returns { toast } for imperatively adding toast notifications. Must be used
 * inside a ToastProvider.
 *
 * @example
 * const { toast } = useToast();
 * toast({ title: 'Saved', variant: 'success' });
 *
 * @example
 * const saving = toast({ title: 'Saving', isLoading: true });
 * await save();
 * saving.update({ title: 'Saved', variant: 'success', isLoading: false });
 */
function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (ctx === null) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

export { Toast, ToastProvider, useToast };
export type { ToastLabels, ToastProviderLabels } from './Toast.labels';
export { DEFAULT_TOAST_LABELS, DEFAULT_PROVIDER_LABELS } from './Toast.labels';
export default Toast;
