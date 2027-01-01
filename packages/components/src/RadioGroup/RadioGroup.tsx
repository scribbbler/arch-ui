import React, {
  createContext,
  forwardRef,
  useContext,
  useId,
  useImperativeHandle,
  useRef,
} from 'react';
import { useFormReset } from '../field/useFormReset';
import { useKeptValue } from '../kept-value/useKeptValue';
import { GroupError, useGroupState } from '../field/GroupError';
import './RadioGroup.css';

const noop: RadioGroupContextValue['onChange'] = () => undefined;

/* ─── Context ────────────────────────────────────────────────────────────────── */

export interface RadioGroupContextValue {
  name: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  /** Shows every radio in the error look. */
  invalid?: boolean;
  required?: boolean;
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
  /** Currently selected radio value. Leave it out to let the group keep track. */
  value?: string;
  /** The value selected at the start, for a group that keeps track itself. */
  defaultValue?: string;
  /** Called when the selected value changes. */
  onChange?: (value: string) => void;
  /** Layout direction of radio items. Defaults to 'vertical'. */
  direction?: 'vertical' | 'horizontal';
  /** Disables all radios in the group. Also inherited from FormControl. */
  disabled?: boolean;
  /** Says what is wrong, and shows every radio in the error look. */
  errorMessage?: React.ReactNode;
  /** The form can't be sent until one is chosen. Adds a star to the legend. */
  required?: boolean;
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
 *   <Radio value="small">Small</Radio>
 *   <Radio value="medium">Medium</Radio>
 *   <Radio value="large">Large</Radio>
 * </RadioGroup>
 */
const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  function RadioGroup(
    {
      legend,
      name,
      value: valueProp,
      defaultValue = '',
      onChange: onChangeProp,
      direction = 'vertical',
      disabled: disabledProp,
      errorMessage,
      required: requiredProp,
      children,
      className,
    },
    ref
  ) {
    const id = useId();
    const [value, onChange, resetValue] = useKeptValue(valueProp, defaultValue, onChangeProp, '');
    const groupRef = useRef<HTMLFieldSetElement>(null);
    useImperativeHandle(ref, () => groupRef.current as HTMLFieldSetElement, []);
    useFormReset(groupRef, () => {
      /* The browser chooses what it had at first, and React doesn't notice. */
      for (const radio of groupRef.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? []) {
        if (radio.name === name) radio.checked = radio.value === value;
      }
      resetValue();
    });
    const { disabled, required, invalid, describedBy } = useGroupState({
      id,
      disabled: disabledProp,
      required: requiredProp,
      errorMessage,
    });

    /* Arrow key navigation — ARIA radio group pattern */
    const handleKeyDown = (e: React.KeyboardEvent<HTMLFieldSetElement>) => {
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
    };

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
      <RadioGroupContext.Provider value={{ name, value, onChange, disabled, invalid, required }}>
        <fieldset
          ref={groupRef}
          className={fieldsetClasses}
          role="radiogroup"
          aria-disabled={disabled || undefined}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onKeyDown={handleKeyDown}
        >
          <legend
            className="superui-radio-group__legend"
            data-required={required ? 'true' : undefined}
          >
            {legend}
          </legend>
          <div className={itemsClasses}>{children}</div>
          <GroupError id={id}>{errorMessage}</GroupError>
        </fieldset>
      </RadioGroupContext.Provider>
    );
  }
);

export { RadioGroup };
export default RadioGroup;
