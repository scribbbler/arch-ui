import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Button } from '../Button';
import { useLocale } from '../Locale';
import { readTime } from '../motion/readTime';
import { Portal } from '../Portal';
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
   * Auto-dismiss delay in milliseconds. Pass 0 for persistent toast.
   * Defaults to 5000.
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
  /** Whether to pause the auto-dismiss timer when hovering. Defaults to true. */
  pauseOnHover?: boolean;
  /** Override default labels for internationalisation. */
  labels?: Partial<ToastLabels>;
  /** Additional CSS class names. */
  className?: string;
}

export interface ToastProviderProps {
  /** Stack position on screen. Defaults to 'top-right'. */
  position?: ToastPosition;
  /** Override default labels for internationalisation. */
  labels?: Partial<ToastProviderLabels>;
  /** App content to wrap. */
  children: React.ReactNode;
}

/* ─── Context ────────────────────────────────────────────────────────────────── */

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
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
    duration = 5000,
    closeable = true,
    pauseOnHover = true,
    onClose,
    labels,
    className,
  },
  ref
) {
  const locale = useLocale();
  const mergedLabels = { ...DEFAULT_TOAST_LABELS, dismiss: locale.toast.close, ...labels };
  const elementRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => elementRef.current as HTMLDivElement);
  const [exiting, setExiting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCloseRef = useRef(onClose);
  const remainingRef = useRef(duration);
  const startTimeRef = useRef(Date.now());

  /* Keep callback ref fresh without restarting timers */
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /* The exit has its own timer, so nothing that restarts or pauses the
     auto-dismiss timer can stop a closing toast from being removed. */
  const dismiss = useCallback(() => {
    if (exitTimerRef.current !== null) return;
    setExiting(true);
    /* As long as the exit animation in the stylesheet. */
    const exitDuration = elementRef.current
      ? readTime(elementRef.current, '--motion-semantic-duration-normal')
      : 0;
    exitTimerRef.current = setTimeout(() => {
      onCloseRef.current();
    }, exitDuration);
  }, []);

  useEffect(
    () => () => {
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    if (duration === 0) return;
    remainingRef.current = duration;
    startTimeRef.current = Date.now();
    const id = setTimeout(dismiss, duration);
    timerRef.current = id;
    return () => {
      clearTimeout(id);
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [duration, dismiss]);

  const handleMouseEnter = useCallback(() => {
    if (!pauseOnHover || duration === 0) return;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    remainingRef.current = remainingRef.current - (Date.now() - startTimeRef.current);
  }, [pauseOnHover, duration]);

  const handleMouseLeave = useCallback(() => {
    if (!pauseOnHover || duration === 0 || remainingRef.current <= 0) return;
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(dismiss, remainingRef.current);
  }, [pauseOnHover, duration, dismiss]);

  const ariaLive = variant === 'danger' ? 'assertive' : 'polite';

  const resolvedIcon = icon === undefined ? defaultIcons[variant] : icon;

  const classes = [
    'superui-toast',
    `superui-toast--${variant}`,
    exiting && 'superui-toast--exiting',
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
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
          size="compact"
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

/* ─── ToastProvider ──────────────────────────────────────────────────────────── */

/**
 * ToastProvider
 *
 * Place once at the root of your application. Provides the useToast hook and
 * renders a portal-mounted toast stack.
 *
 * @example
 * <ToastProvider position="top-right">
 *   <App />
 * </ToastProvider>
 */
function ToastProvider({ position = 'top-right', labels, children }: ToastProviderProps) {
  const mergedProviderLabels = { ...DEFAULT_PROVIDER_LABELS, ...labels };
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const uid = useId();
  const counterRef = useRef(0);

  const addToast = useCallback((options: ToastOptions) => {
    counterRef.current += 1;
    const id = `${uid}-toast-${counterRef.current}`;
    setToasts((prev) => [...prev, { ...options, id }]);
  }, [uid]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const containerClasses = [
    'superui-toast-container',
    `superui-toast-container--${position}`,
  ].join(' ');

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <Portal>
        <div className={containerClasses} aria-label={mergedProviderLabels.notifications}>
          {toasts.map((item) => (
            <Toast
              key={item.id}
              variant={item.variant}
              title={item.title}
              description={item.description}
              icon={item.icon}
              duration={item.duration}
              closeable={item.closeable}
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
