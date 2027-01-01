import React, { forwardRef, useId, useImperativeHandle, useRef } from 'react';
import { useFormReset } from '../field/useFormReset';
import { useFormControl } from '../FormControl/index';
import './Toggle.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type ToggleSize = 'xsmall' | 'small' | 'medium';

export interface ToggleProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Whether the toggle is in the on (checked) state. */
  checked?: boolean;
  /** Whether the toggle is disabled. Also picked up from nearest FormControl context. */
  disabled?: boolean;
  /** Callback fired when the checked state changes. */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Optional label text rendered beside the track. */
  children?: React.ReactNode;
  /** Size variant. xsmall = 28px wide track, small = 40px, medium = 52px. Defaults to 'medium'. */
  size?: ToggleSize;
  /** Side of the label. Use 'start' for a list of settings. Defaults to 'end'. */
  labelPlacement?: 'start' | 'end';
  /** Takes the whole width, with the label and the switch at opposite ends. */
  fullWidth?: boolean;
  /** Icon in the handle while it is on. Not shown at size xsmall. */
  onIcon?: React.ReactNode;
  /** Icon in the handle while it is off. Not shown at size xsmall. */
  offIcon?: React.ReactNode;
  /** Additional CSS class names applied to the outermost wrapper element. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Toggle
 *
 * A binary on/off switch rendered as a styled checkbox with role="switch".
 * Thumb position communicates state without relying on colour alone.
 * When placed inside a FormControl, it automatically inherits disabled and
 * required state.
 *
 * @example
 * // Standalone
 * <Toggle aria-label="Enable notifications" />
 *
 * // With label text
 * <Toggle>Enable notifications</Toggle>
 *
 * // Inside FormControl
 * <FormControl id="notifications" disabled>
 *   <Toggle>Enable notifications</Toggle>
 * </FormControl>
 */
const Toggle = forwardRef<HTMLInputElement, ToggleProps>(function Toggle(
  {
    checked,
    disabled: disabledProp,
    onChange,
    children,
    size = 'medium',
    labelPlacement = 'end',
    fullWidth = false,
    onIcon,
    offIcon,
    className,
    id: idProp,
    ...rest
  },
  ref
) {
  const ctx = useFormControl();
  const generatedId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);
  useFormReset(inputRef, () => {
    /* The browser puts it back to how it was at first, and React doesn't notice. */
    if (inputRef.current && checked !== undefined) inputRef.current.checked = checked;
  });

  /* Merge props with context — explicit props take priority */
  const id = idProp ?? (ctx.id ? ctx.id : generatedId);
  const disabled = disabledProp ?? ctx.disabled;
  const required = rest.required ?? ctx.required;

  const hasIcons = size !== 'xsmall' && (onIcon != null || offIcon != null);

  const wrapperClasses = [
    'superui-toggle',
    `superui-toggle--${size}`,
    disabled ? 'superui-toggle--disabled' : '',
    labelPlacement === 'start' && 'superui-toggle--label-start',
    fullWidth && 'superui-toggle--full-width',
    hasIcons && 'superui-toggle--with-icons',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label className={wrapperClasses} htmlFor={id}>
      <input
        {...rest}
        ref={inputRef}
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        required={required}
        onChange={onChange}
        aria-checked={checked}
        aria-disabled={disabled ? true : undefined}
        aria-required={required ? true : undefined}
        className="superui-toggle__input"
      />
      <span className="superui-toggle__track" aria-hidden="true">
        <span className="superui-toggle__thumb">
          {hasIcons && (
            <>
              <span className="superui-toggle__icon superui-toggle__icon--on">{onIcon}</span>
              <span className="superui-toggle__icon superui-toggle__icon--off">{offIcon}</span>
            </>
          )}
        </span>
      </span>
      {children && (
        <span className="superui-toggle__label">{children}</span>
      )}
    </label>
  );
});

export { Toggle };
export default Toggle;
