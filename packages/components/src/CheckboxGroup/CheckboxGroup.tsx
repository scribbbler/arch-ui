import React, { forwardRef, useCallback, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Checkbox } from '../Checkbox';
import { GroupError, useGroupState } from '../field/GroupError';
import { useFormReset } from '../field/useFormReset';
import {
  CheckboxGroupContext,
  type CheckboxGroupContextValue,
  type CheckboxOption,
} from './checkboxGroupContext';
import './CheckboxGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CheckboxGroupProps {
  /** Accessible label for the group. Rendered as a <legend>. Required. */
  legend: string;
  /** Layout direction of checkbox items. Defaults to 'vertical'. */
  direction?: 'vertical' | 'horizontal';
  /** Disables all Checkbox children via context. Also inherited from FormControl. */
  disabled?: boolean;
  /** The `value` of each checked checkbox. Then the group decides what is checked. */
  value?: string[];
  /** The checked ones to start with, when you don't pass `value`. */
  defaultValue?: string[];
  /** Called with the `value` of every checked checkbox. */
  onChange?: (value: string[]) => void;
  /** Name for every checkbox in a form. */
  name?: string;
  /** Adds a checkbox on top that checks all the others. Each of them needs a `value`. */
  selectAllLabel?: React.ReactNode;
  /** Says what is wrong, and shows every checkbox in the error look. */
  errorMessage?: React.ReactNode;
  /** Adds a star to the legend. Your app checks that something is chosen. */
  required?: boolean;
  /** Checkbox components to render. */
  children?: React.ReactNode;
  /** Additional CSS class names for the fieldset. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * CheckboxGroup
 *
 * Wraps related Checkbox components in an accessible `<fieldset>` with a
 * `<legend>`. Propagates `disabled` to all children via context.
 *
 * @example
 * <CheckboxGroup legend="Preferred contact">
 *   <Checkbox value="email" onChange={...}>Email</Checkbox>
 *   <Checkbox value="phone" onChange={...}>Phone</Checkbox>
 * </CheckboxGroup>
 *
 * @example
 * <CheckboxGroup legend="Colors" selectAllLabel="All" value={colors} onChange={setColors}>
 *   <Checkbox value="blue">Blue</Checkbox>
 *   <Checkbox value="green">Green</Checkbox>
 * </CheckboxGroup>
 */
const CheckboxGroup = forwardRef<HTMLFieldSetElement, CheckboxGroupProps>(
  function CheckboxGroup(
    {
      legend,
      direction = 'vertical',
      disabled: disabledProp,
      value,
      defaultValue,
      onChange,
      name,
      selectAllLabel,
      errorMessage,
      required: requiredProp,
      children,
      className,
    },
    ref
  ) {
    const id = useId();
    const { disabled, required, invalid, describedBy } = useGroupState({
      id,
      disabled: disabledProp,
      required: requiredProp,
      errorMessage,
    });

    /* ── What is checked ─────────────────────────────────────────────────── */

    const hasSelectAll = selectAllLabel != null;
    const isInCharge =
      value !== undefined || defaultValue !== undefined || Boolean(onChange) || hasSelectAll;
    const [ownValues, setOwnValues] = useState(defaultValue ?? []);
    const values = value ?? ownValues;
    const groupRef = useRef<HTMLFieldSetElement>(null);
    useImperativeHandle(ref, () => groupRef.current as HTMLFieldSetElement, []);
    useFormReset(groupRef, () => setOwnValues(defaultValue ?? []));

    const change = useCallback(
      (next: string[]) => {
        setOwnValues(next);
        onChange?.(next);
      },
      [onChange]
    );
    const onToggle = useCallback(
      (option: string, checked: boolean) => {
        const others = values.filter((other) => other !== option);
        change(checked ? [...others, option] : others);
      },
      [change, values]
    );

    /* ── Select all ──────────────────────────────────────────────────────── */

    const [options, setOptions] = useState<CheckboxOption[]>([]);
    const register = useCallback((option: CheckboxOption) => {
      setOptions((all) => [...all, option]);
      return () => setOptions((all) => all.filter((other) => other !== option));
    }, []);

    /* A disabled one keeps its state, and doesn't count. */
    const available = options.filter((option) => !option.disabled).map((option) => option.value);
    const isAll = available.length > 0 && available.every((option) => values.includes(option));
    const isSome = !isAll && (options.length === 0 ? values.length > 0 : options.some((option) => values.includes(option.value)));

    const toggleAll = () => {
      const others = values.filter((option) => !available.includes(option));
      change(isAll ? others : [...others, ...available]);
    };

    const context = useMemo<CheckboxGroupContextValue>(
      () => ({
        disabled,
        invalid,
        name,
        ...(isInCharge && { values, onToggle }),
        ...(hasSelectAll && { register }),
      }),
      [disabled, invalid, name, isInCharge, values, onToggle, hasSelectAll, register]
    );

    const fieldsetClasses = ['superui-checkbox-group', className]
      .filter(Boolean)
      .join(' ');

    const itemsClasses = [
      'superui-checkbox-group__items',
      direction === 'horizontal' && 'superui-checkbox-group__items--horizontal',
      hasSelectAll && 'superui-checkbox-group__items--below',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <fieldset
        ref={groupRef}
        className={fieldsetClasses}
        disabled={disabled}
        aria-describedby={describedBy}
      >
        <legend
          className="superui-checkbox-group__legend"
          data-required={required ? 'true' : undefined}
        >
          {legend}
        </legend>
        {hasSelectAll && (
          <Checkbox
            className="superui-checkbox-group__all"
            checked={isAll}
            indeterminate={isSome}
            disabled={disabled}
            isError={invalid}
            onChange={toggleAll}
          >
            {selectAllLabel}
          </Checkbox>
        )}
        <CheckboxGroupContext.Provider value={context}>
          <div className={itemsClasses}>{children}</div>
        </CheckboxGroupContext.Provider>
        <GroupError id={id}>{errorMessage}</GroupError>
      </fieldset>
    );
  }
);

export { CheckboxGroup };
export default CheckboxGroup;
