import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { useAnnouncer } from '../announcer';
import { useWords } from '../Locale/useWords';
import { DEFAULT_FORM_CONTROL_LABELS, type FormControlLabels } from './FormControl.labels';
import './FormControl.css';

/* ─── Context ─────────────────────────────────────────────────────────────────── */

export interface FormControlContextValue {
  /** The root field id shared by label, input, helper text, and error message. */
  id: string;
  /** Whether the field is required. */
  required: boolean;
  /** Whether the field is disabled. */
  disabled: boolean;
  /** Whether the field is in an invalid / error state. */
  invalid: boolean;
  /** Whether people can read the field but not change it. */
  readOnly: boolean;
  /** Whether people can leave the field empty, and the label says so. */
  optional: boolean;
  /** Whether what was typed is right. */
  positive: boolean;
  /** Ids of messages that a field adds to its description. */
  messageIds: string[];
  /** Whether there is a FormLabel. Its id is `{id}-label`. */
  hasLabel: boolean;
}

const noControl: FormControlContextValue = {
  id: '',
  required: false,
  disabled: false,
  invalid: false,
  readOnly: false,
  optional: false,
  positive: false,
  messageIds: [],
  hasLabel: false,
};

const FormControlContext = createContext<FormControlContextValue | null>(null);

/** Kept apart, so that a message can register without a loop. */
const RegisterContext = createContext<(part: string) => () => void>(() => () => undefined);

const LabelsContext = createContext<Partial<FormControlLabels> | undefined>(undefined);

/**
 * useFormControl
 *
 * Returns the nearest FormControl context. Safe to call outside a FormControl —
 * returns sensible defaults so standalone inputs still work.
 */
export function useFormControl(): FormControlContextValue {
  return useContext(FormControlContext) ?? noControl;
}

/** Tells the FormControl that a part is there. Gives the part its id. Not part of the public API. */
export function useFormMessage(part: string, isShown = true): string | undefined {
  const { id } = useFormControl();
  const register = useContext(RegisterContext);
  useEffect(() => (isShown ? register(part) : undefined), [isShown, part, register]);
  return id ? `${id}-${part}` : undefined;
}

/**
 * Keeps the FormControl away from fields in a popup, such as the time in a calendar. They would
 * take the id and the errors of the field that opened it. Not part of the public API.
 */
export function OutsideFormControl({ children }: { children: React.ReactNode }) {
  return <FormControlContext.Provider value={null}>{children}</FormControlContext.Provider>;
}

/* ─── FormControl ─────────────────────────────────────────────────────────────── */

export interface FormControlProps {
  /**
   * Root id for the field group. Auto-generated via useId when not provided.
   * Supply an explicit id when server-rendering to avoid hydration mismatches.
   */
  id?: string;
  /** Marks the field as required. Propagated via context. */
  required?: boolean;
  /** Disables the entire field group. Propagated via context. */
  disabled?: boolean;
  /** Puts the field into an invalid / error state. Propagated via context. */
  invalid?: boolean;
  /** People can read, focus and copy the field, but not change it. The label says so. */
  readOnly?: boolean;
  /** Adds "(optional)" to the label. Use it when most fields in the form are required. */
  optional?: boolean;
  /** Says that what was typed is right. Shows FormSuccessMessage. `invalid` wins. */
  positive?: boolean;
  /** Override default labels for internationalisation. */
  labels?: Partial<FormControlLabels>;
  children?: React.ReactNode;
  className?: string;
}

/**
 * FormControl
 *
 * A context-providing wrapper that connects a label, input, helper text, and
 * error message through shared ARIA ids and state. Place FormLabel, an input
 * component, and optionally FormHelperText / FormErrorMessage as children.
 *
 * @example
 * <FormControl id="email" required invalid={hasError}>
 *   <FormLabel>Email address</FormLabel>
 *   <Input type="email" />
 *   <FormHelperText>We'll never share your email.</FormHelperText>
 *   <FormErrorMessage>A valid email is required.</FormErrorMessage>
 * </FormControl>
 */
const FormControl = forwardRef<HTMLDivElement, FormControlProps>(
  function FormControl(
    {
      id: idProp,
      required = false,
      disabled = false,
      invalid = false,
      readOnly = false,
      optional = false,
      positive = false,
      labels,
      children,
      className,
    },
    ref
  ) {
    const generatedId = useId();
    const id = idProp ?? generatedId;

    const [parts, setParts] = useState<string[]>([]);
    const register = useCallback((part: string) => {
      setParts((current) => [...current, part]);
      return () =>
        setParts((current) => {
          const at = current.indexOf(part);
          return current.filter((_, index) => index !== at);
        });
    }, []);

    const contextValue = useMemo<FormControlContextValue>(
      () => ({
        id,
        required,
        disabled,
        invalid,
        readOnly,
        optional: optional && !required,
        positive: positive && !invalid,
        messageIds: parts.filter((part) => part !== 'label').map((part) => `${id}-${part}`),
        hasLabel: parts.includes('label'),
      }),
      [id, required, disabled, invalid, readOnly, optional, positive, parts]
    );

    const classes = ['superui-form-control', className].filter(Boolean).join(' ');

    return (
      <FormControlContext.Provider value={contextValue}>
        <RegisterContext.Provider value={register}>
          <LabelsContext.Provider value={labels}>
            <div ref={ref} className={classes}>
              {children}
            </div>
          </LabelsContext.Provider>
        </RegisterContext.Provider>
      </FormControlContext.Provider>
    );
  }
);

/* ─── FormLabel ──────────────────────────────────────────────────────────────── */

export interface FormLabelProps {
  children?: React.ReactNode;
  /** Shown at the other end of the line, such as a FormCounter or a link. Not part of the name. */
  endContent?: React.ReactNode;
  className?: string;
}

/**
 * FormLabel
 *
 * Renders a `<label>` whose `htmlFor` is wired to the nearest FormControl id.
 * Must be used inside a FormControl.
 */
const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  function FormLabel({ children, endContent, className }, ref) {
    const { id, required, disabled, optional, readOnly } = useFormControl();
    const labels = useWords('formControl', DEFAULT_FORM_CONTROL_LABELS, useContext(LabelsContext));
    const labelId = useFormMessage('label');
    const note = [optional && labels.optional, readOnly && labels.readOnly].filter(Boolean).join(' ');

    const classes = ['superui-form-label', className].filter(Boolean).join(' ');

    const label = (
      <label
        ref={ref}
        id={labelId}
        htmlFor={id || undefined}
        className={classes}
        data-required={required ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
      >
        {children}
        {note && <span className="superui-form-label__note"> {note}</span>}
      </label>
    );

    if (endContent == null) return label;
    return (
      <div className="superui-form-label-row">
        {label}
        <div className="superui-form-label-row__end">{endContent}</div>
      </div>
    );
  }
);

/* ─── FormHelperText ──────────────────────────────────────────────────────────── */

export interface FormHelperTextProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * FormHelperText
 *
 * Renders persistent guidance text below the input. Its id (`{id}-helper`) is
 * referenced by the input's aria-describedby.
 */
const FormHelperText = forwardRef<HTMLDivElement, FormHelperTextProps>(
  function FormHelperText({ children, className }, ref) {
    const { id } = useFormControl();

    const classes = ['superui-form-helper-text', className]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={ref} id={id ? `${id}-helper` : undefined} className={classes}>
        {children}
      </div>
    );
  }
);

/* ─── ErrorHint ───────────────────────────────────────────────────────────────── */

/**
 * ErrorHint
 *
 * How an error under a field looks: a filled warning triangle and the text. Not part of the
 * public API. Apps use FormErrorMessage. Fields that write their own errors use this.
 */
const ErrorHint = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function ErrorHint({ children, className, ...rest }, ref) {
    const classes = ['superui-form-error-message', className].filter(Boolean).join(' ');
    return (
      <div ref={ref} className={classes} {...rest}>
        <WarningIcon filled className="superui-form-error-message__icon" />
        <div className="superui-form-error-message__text">{children}</div>
      </div>
    );
  }
);

/* ─── FormErrorMessage ───────────────────────────────────────────────────────── */

export interface FormErrorMessageProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * FormErrorMessage
 *
 * Renders a validation error below the input. Only mounts when the nearest
 * FormControl's `invalid` is true — mounting/unmounting triggers the
 * `role="alert"` announcement in screen readers.
 *
 * Its id (`{id}-error`) is referenced by the input's aria-describedby.
 */
const FormErrorMessage = forwardRef<HTMLDivElement, FormErrorMessageProps>(
  function FormErrorMessage({ children, className }, ref) {
    const { id, invalid } = useFormControl();

    if (!invalid) return null;

    return (
      <ErrorHint
        ref={ref}
        id={id ? `${id}-error` : undefined}
        role="alert"
        aria-live="polite"
        className={className}
      >
        {children}
      </ErrorHint>
    );
  }
);

/* ─── FormSuccessMessage ─────────────────────────────────────────────────────── */

export interface FormSuccessMessageProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * FormSuccessMessage
 *
 * Says that what was typed is right, such as "That name is free". Only there when the
 * nearest FormControl is `positive`. It is announced when it appears.
 */
const FormSuccessMessage = forwardRef<HTMLDivElement, FormSuccessMessageProps>(
  function FormSuccessMessage({ children, className }, ref) {
    const { positive } = useFormControl();
    const id = useFormMessage('success', positive);
    const announce = useAnnouncer();
    const textRef = useRef<HTMLDivElement>(null);

    const wasPositive = useRef(positive);
    useEffect(() => {
      if (positive && !wasPositive.current) announce(textRef.current?.textContent ?? '');
      wasPositive.current = positive;
    }, [announce, positive]);

    if (!positive) return null;

    return (
      <div
        ref={ref}
        id={id}
        className={['superui-form-success-message', className].filter(Boolean).join(' ')}
      >
        <CheckCircleIcon filled className="superui-form-success-message__icon" />
        <div ref={textRef} className="superui-form-success-message__text">
          {children}
        </div>
      </div>
    );
  }
);

/* ─── Exports ─────────────────────────────────────────────────────────────────── */

export {
  FormControl,
  FormLabel,
  FormHelperText,
  FormErrorMessage,
  ErrorHint,
  FormSuccessMessage,
};
export default FormControl;
