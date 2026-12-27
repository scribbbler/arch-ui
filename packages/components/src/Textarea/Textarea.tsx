import React, { forwardRef, useCallback, useId, useLayoutEffect, useRef } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import { clearField } from '../field/clearField';
import { useField } from '../field/useField';
import { useOwnText } from '../field/useOwnText';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useWords } from '../Locale/useWords';
import { DEFAULT_TEXTAREA_LABELS, type TextareaLabels } from './Textarea.labels';
import './Textarea.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type TextareaResize = 'none' | 'vertical' | 'both';
export type TextareaSize = 'xsmall' | 'small' | 'medium' | 'large';

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  /** Initial visible number of text lines. Defaults to 3. */
  rows?: number;
  /**
   * CSS resize behaviour. Defaults to 'vertical'.
   * Automatically overridden to 'none' when autoResize is true.
   */
  resize?: TextareaResize;
  /**
   * When true, the textarea grows to fit its content by setting height to
   * scrollHeight on every input event. resize is forced to 'none'.
   */
  autoResize?: boolean;
  /** Shows a clear button when the textarea has content. */
  clearable?: boolean;
  /** Shows a positive (success/valid) border style. */
  positive?: boolean;
  /** Size variant — controls padding and font size. Defaults to 'medium'. */
  size?: TextareaSize;
  /** Disables the textarea. Also inherited from FormControl context. */
  disabled?: boolean;
  /** Makes the textarea read-only. */
  readOnly?: boolean;
  /** Additional CSS class names applied to the textarea element. */
  className?: string;
  /** Shows a green checkmark trailing icon indicating a complete/valid field. */
  complete?: boolean;
  /** Shows a red X trailing icon indicating an incomplete/invalid field. */
  incomplete?: boolean;
  /** Shows a Spinner trailing icon indicating the field is loading. */
  loading?: boolean;
  /** Renders a Skeleton placeholder instead of the component. */
  preloading?: boolean;
  /** Override default labels for internationalisation. */
  labels?: Partial<TextareaLabels>;
}

/* The line height and padding of each size in Textarea.css. */
const lines = {
  xsmall: ['typography-scale-paragraph-xsmall-line-height', 'spacing-component-xsmall'],
  small: ['typography-scale-paragraph-small-line-height', 'spacing-component-small'],
  medium: ['typography-scale-paragraph-medium-line-height', 'spacing-field-padding-y'],
  large: ['typography-scale-paragraph-large-line-height', 'spacing-component-large'],
} as const;

/** The skeleton is as tall as the field it stands for. */
const getSkeletonHeight = (size: keyof typeof lines, rows: number) => {
  const [line, padding] = lines[size];
  return `calc(${rows} * var(--${line}) + 2 * var(--${padding}) + 2 * var(--border-width-control))`;
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Textarea
 *
 * A multi-line text input. When placed inside a FormControl, it automatically
 * inherits the field id, required state, disabled state, invalid state, and
 * aria-describedby wiring.
 *
 * @example
 * // Standalone
 * <Textarea rows={5} placeholder="Leave a comment…" aria-label="Comment" />
 *
 * // Inside FormControl
 * <FormControl id="bio" required>
 *   <FormLabel>Bio</FormLabel>
 *   <Textarea rows={4} autoResize />
 *   <FormHelperText>Tell us a little about yourself.</FormHelperText>
 * </FormControl>
 */
const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      rows = 3,
      resize = 'vertical',
      autoResize = false,
      clearable = false,
      positive: positiveProp = false,
      size = 'medium',
      labels: labelsProp,
      disabled: disabledProp,
      readOnly: readOnlyProp,
      required: requiredProp,
      className,
      complete = false,
      incomplete = false,
      loading = false,
      preloading = false,
      id: idProp,
      'aria-describedby': ariaDescribedByProp,
      'aria-invalid': ariaInvalidProp,
      value,
      defaultValue,
      onChange,
      ...rest
    },
    ref
  ) {
    const labels = useWords('textarea', DEFAULT_TEXTAREA_LABELS, labelsProp);
    const { id, disabled, readOnly, required, invalid, positive, describedBy } = useField({
      id: idProp,
      disabled: disabledProp,
      readOnly: readOnlyProp,
      required: requiredProp,
      positive: positiveProp,
      invalid: ariaInvalidProp,
      'aria-label': rest['aria-label'],
      'aria-labelledby': rest['aria-labelledby'],
      'aria-describedby': ariaDescribedByProp,
    });
    const loadingId = useId();
    const ariaDescribedBy =
      [describedBy, loading && loadingId].filter(Boolean).join(' ') || undefined;

    /* autoResize — grow the textarea to fit its content */
    const internalRef = useRef<HTMLTextAreaElement | null>(null);
    useFieldFocus(internalRef);

    const setRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        internalRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current =
            node;
        }
      },
      [ref]
    );

    const { text, setOwnText, startOver, textProps } = useOwnText(internalRef, value, defaultValue);
    /* The skeleton replaces the field, so what was typed in it is gone. */
    if (preloading) startOver();

    const fitHeight = useCallback(() => {
      const el = internalRef.current;
      if (!autoResize || !el) return;
      /* Reset height first so scrollHeight reports the natural content height */
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }, [autoResize]);

    /* Also for text that was there from the start, or that the parent changes. An empty field
       that never grew keeps the height of its rows. */
    useLayoutEffect(() => {
      if (text !== '' || internalRef.current?.style.height) fitHeight();
    }, [text, fitHeight]);

    const handleChange = useCallback(
      (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        setOwnText(event.target.value);
        fitHeight();
        onChange?.(event);
      },
      [fitHeight, onChange, setOwnText]
    );

    const showClear = clearable && !disabled && !readOnly && text !== '';

    const effectiveResize = autoResize ? 'none' : resize;

    const classes = [
      'superui-textarea',
      `superui-textarea--${size}`,
      positive ? 'superui-textarea--positive' : '',
      autoResize
        ? 'superui-textarea--auto-resize'
        : `superui-textarea--resize-${effectiveResize}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    /* Determine trailing icon: loading > complete > incomplete */
    let trailingIcon: React.ReactNode = null;
    if (loading) {
      trailingIcon = <Spinner size="xsmall" />;
    } else if (complete) {
      trailingIcon = (
        <CheckCircleIcon filled />
      );
    } else if (incomplete) {
      trailingIcon = (
        <CancelIcon filled />
      );
    }

    const wrapperClasses = [
      'superui-textarea-wrapper',
      `superui-textarea-wrapper--${size}`,
      trailingIcon && 'superui-textarea-wrapper--has-icon',
      showClear && 'superui-textarea-wrapper--clearable',
      complete && 'superui-textarea-wrapper--complete',
      incomplete && 'superui-textarea-wrapper--incomplete',
      loading && 'superui-textarea-wrapper--loading',
    ]
      .filter(Boolean)
      .join(' ');

    /* Preloading: render a skeleton instead. Must stay below every hook. */
    if (preloading) {
      return <Skeleton width="100%" height={getSkeletonHeight(size, rows)} />;
    }

    return (
      <div className={wrapperClasses}>
        <textarea
          {...rest}
          {...textProps}
          ref={setRef}
          id={id}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-required={required ? true : undefined}
          aria-invalid={invalid ? true : undefined}
          aria-disabled={disabled ? true : undefined}
          aria-describedby={ariaDescribedBy}
          className={classes}
          onChange={handleChange}
        />
        {showClear && (
          <Button
            kind="tertiary"
            size="small"
            shape="square"
            className="superui-textarea__clear"
            onClick={() => clearField(internalRef.current)}
            aria-label={labels.clear}
            startEnhancer={<CloseIcon />}
          />
        )}
        {trailingIcon && (
          <span className="superui-textarea__trailing-icon" aria-hidden="true">
            {trailingIcon}
          </span>
        )}
        {loading && (
          <span id={loadingId}>
            <VisuallyHidden>{labels.loading}</VisuallyHidden>
          </span>
        )}
      </div>
    );
  }
);

export { Textarea };
export default Textarea;
