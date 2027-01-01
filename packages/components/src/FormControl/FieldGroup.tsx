import React, { createContext, forwardRef, useContext } from 'react';
import { useFormControl } from './FormControl';
import './FieldGroup.css';

const FieldGroupContext = createContext(false);

/** Says whether a field is joined to others. Not part of the public API. */
export const useFieldGroup = () => useContext(FieldGroupContext);

export interface FieldGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The fields to join, in a row. One takes the label around them. Give each of the others
   * an `aria-label`.
   */
  children?: React.ReactNode;
}

/**
 * FieldGroup
 *
 * Joins fields that make one answer, such as an amount and its unit, or a link and a button
 * that copies it.
 *
 * @example
 * <FormControl>
 *   <FormLabel>Weight</FormLabel>
 *   <FieldGroup>
 *     <Input inputMode="decimal" />
 *     <Select aria-label="Unit"><option>kg</option><option>lb</option></Select>
 *   </FieldGroup>
 * </FormControl>
 */
const FieldGroup = forwardRef<HTMLDivElement, FieldGroupProps>(function FieldGroup(
  { children, className, 'aria-label': label, 'aria-labelledby': labelledBy, ...rest },
  ref
) {
  const { id, hasLabel } = useFormControl();
  const name = labelledBy ?? (!label && id && hasLabel ? `${id}-label` : undefined);

  return (
    <FieldGroupContext.Provider value>
      <div
        {...rest}
        ref={ref}
        role={label || name ? 'group' : undefined}
        aria-label={label}
        aria-labelledby={name}
        className={['superui-field-group', className].filter(Boolean).join(' ')}
      >
        {children}
      </div>
    </FieldGroupContext.Provider>
  );
});

export { FieldGroup };
