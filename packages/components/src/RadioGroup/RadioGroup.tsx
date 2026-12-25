import React, {
  createContext,
  forwardRef,
  useContext,
  useCallback,
} from 'react';
import './RadioGroup.css';

/* Plain JavaScript callers can leave out onChange. */
const noop: RadioGroupContextValue['onChange'] = () => undefined;

/* ─── Context ────────────────────────────────────────────────────────────────── */

export interface RadioGroupContextValue {
  name: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

const noGroup: RadioGroupContextValue = {
  name: '',
  value: '',
  onChange: noop,
  disabled: false,
};

export const RadioGroupContext = createContext<RadioGroupContextValue>(noGroup);

/**
 * useRadioGroup — read the nearest RadioGroup context.
 * Must be used inside a RadioGroup.
 */
export function useRadioGroup(): RadioGroupContextValue {
  return useContext(RadioGroupContext);
}

/**
 * useParentRadioGroup — the same, but null when there is no RadioGroup around it.
 * Radio and RadioV2 use it to tell whether a group is in charge.
 */
export function useParentRadioGroup(): RadioGroupContextValue | null {
  const group = useContext(RadioGroupContext);
  return group === noGroup ? null : group;
}

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface RadioGroupProps {
  /** Accessible label for the group. Rendered as a <legend>. Required. */
  legend: string;
  /** Shared name attribute for all radios in the group. */
  name: string;
  /** Currently selected radio value. */
  value: string;
  /** Called when the selected value changes. */
  onChange: (value: string) => void;
  /** Layout direction of radio items. Defaults to 'vertical'. */
  direction?: 'vertical' | 'horizontal';
  /** Disables all radios in the group. */
  disabled?: boolean;
  /** Radio or RadioV2 components to render. */
  children?: React.ReactNode;
  /** Additional CSS class names for the fieldset. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * RadioGroup
 *
 * Wraps Radio or RadioV2 components in an accessible `<fieldset>` with a `<legend>`.
 * Provides name, value, onChange and disabled via context to the radios inside.
 * Implements arrow key navigation per the ARIA radio group pattern.
 *
 * @example
 * <RadioGroup legend="Preferred size" name="size" value={size} onChange={setSize}>
 *   <Radio value="sm">Small</Radio>
 *   <Radio value="md">Medium</Radio>
 *   <Radio value="lg">Large</Radio>
 * </RadioGroup>
 */
const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  function RadioGroup(
    {
      legend,
      name,
      value,
      onChange = noop,
      direction = 'vertical',
      disabled = false,
      children,
      className,
    },
    ref
  ) {
    /* Arrow key navigation — ARIA radio group pattern */
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLFieldSetElement>) => {
        const isArrow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.key
        );
        if (!isArrow) return;

        /* An option can hold other controls, such as a text field or another group. Their
           arrow keys are theirs. */
        const group = e.currentTarget;
        const radios = Array.from(
          group.querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)')
        ).filter((radio) => radio.name === name && radio.closest('[role="radiogroup"]') === group);
        if (!radios.includes(e.target as HTMLInputElement)) return;

        e.preventDefault();

        const currentIndex = radios.findIndex((r) => r.checked);
        const isNext = e.key === 'ArrowDown' || e.key === 'ArrowRight';
        const isPrev = e.key === 'ArrowUp' || e.key === 'ArrowLeft';

        let nextIndex: number;
        if (currentIndex === -1) {
          nextIndex = isNext ? 0 : radios.length - 1;
        } else if (isNext) {
          nextIndex = (currentIndex + 1) % radios.length;
        } else if (isPrev) {
          nextIndex = (currentIndex - 1 + radios.length) % radios.length;
        } else {
          return;
        }

        const nextRadio = radios[nextIndex];
        nextRadio.focus();
        onChange(nextRadio.value);
      },
      [name, onChange]
    );

    const fieldsetClasses = ['superui-radio-group', className]
      .filter(Boolean)
      .join(' ');

    const itemsClasses = [
      'superui-radio-group__items',
      direction === 'horizontal' && 'superui-radio-group__items--horizontal',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <RadioGroupContext.Provider value={{ name, value, onChange, disabled }}>
        <fieldset
          ref={ref}
          className={fieldsetClasses}
          role="radiogroup"
          aria-disabled={disabled || undefined}
          onKeyDown={handleKeyDown}
        >
          <legend className="superui-radio-group__legend">{legend}</legend>
          <div className={itemsClasses}>{children}</div>
        </fieldset>
      </RadioGroupContext.Provider>
    );
  }
);

export { RadioGroup };
export default RadioGroup;
