import React, { forwardRef, Children, Fragment, isValidElement, cloneElement } from 'react';
import type { ButtonKind, ButtonSize, ButtonShape } from '../Button';
import './ButtonGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ButtonGroupMode = 'radio' | 'checkbox';

export interface ButtonGroupProps {
  /** Selection mode. 'radio' allows single selection, 'checkbox' allows multi. Defaults to 'radio'. */
  mode?: ButtonGroupMode;
  /** Currently selected index (radio) or indices (checkbox). */
  selected?: number | number[];
  /**
   * Called when the user selects an option. Runs after the button's own `onClick`, and not if
   * that calls `preventDefault`.
   */
  onChange?: (event: React.MouseEvent, index: number) => void;
  /** Size applied to all child buttons. Defaults to 'default'. */
  size?: ButtonSize;
  /** Shape applied to all child buttons. Defaults to 'default'. */
  shape?: ButtonShape;
  /** Kind applied to all child buttons. Defaults to 'secondary'. */
  kind?: ButtonKind;
  /** Disables the entire group. To disable one button, set `disabled` on that button. */
  disabled?: boolean;
  /** Button elements to render inside the group. */
  children?: React.ReactNode;
  /** Additional class names applied to the root element. */
  className?: string;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

function isSelected(index: number, selected: number | number[] | undefined): boolean {
  if (selected === undefined) return false;
  if (Array.isArray(selected)) return selected.includes(index);
  return selected === index;
}

/** Takes buttons out of fragments, so each one counts as its own option. */
function flatten(children: React.ReactNode): React.ReactNode[] {
  const flat: React.ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<React.PropsWithChildren>(child) || child.type !== Fragment) {
      flat.push(child);
      return;
    }
    const place = flat.length;
    flatten(child.props.children).forEach((inner, i) => {
      /* Two fragments may use the same keys. */
      flat.push(isValidElement(inner) ? cloneElement(inner, { key: `${place}/${inner.key ?? i}` }) : inner);
    });
  });
  return flat;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * ButtonGroup
 *
 * A group of mutually exclusive (radio) or multi-select (checkbox) buttons.
 * Clones each Button child, injecting shared props for consistent sizing,
 * styling, and selection state.
 *
 * @example
 * <ButtonGroup selected={0} onChange={(e, i) => setSelected(i)}>
 *   <Button>One</Button>
 *   <Button>Two</Button>
 *   <Button>Three</Button>
 * </ButtonGroup>
 */
const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  {
    mode = 'radio',
    selected,
    onChange,
    size = 'default',
    shape = 'default',
    kind = 'secondary',
    disabled = false,
    children,
    className,
  },
  ref
) {
  const rootClasses = [
    'superui-button-group',
    shape === 'pill' && 'superui-button-group--pill',
    disabled && 'superui-button-group--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} role="group" className={rootClasses}>
      {Children.map(flatten(children), (child, index) => {
        if (!isValidElement(child)) return child;

        const button = child as React.ReactElement<Record<string, unknown>>;
        const childSelected = isSelected(index, selected);
        const childDisabled = disabled || Boolean(button.props.disabled);

        return cloneElement(button, {
          kind,
          size,
          shape,
          disabled: childDisabled,
          isSelected: childSelected,
          className: [
            'superui-button-group__item',
            button.props.className,
          ]
            .filter(Boolean)
            .join(' '),
          onClick: (event: React.MouseEvent) => {
            if (childDisabled) return;
            (button.props.onClick as React.MouseEventHandler | undefined)?.(event);
            if (!event.defaultPrevented) onChange?.(event, index);
          },
        });
      })}
    </div>
  );
});

export { ButtonGroup };
export default ButtonGroup;
