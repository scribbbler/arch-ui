import React, { forwardRef, useState, Children, Fragment, isValidElement, cloneElement } from 'react';
import type { ButtonKind, ButtonSize, ButtonShape } from '../Button';
import '../scroll-row/scroll-row.css';
import './ButtonGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ButtonGroupMode = 'radio' | 'checkbox';

export type ButtonGroupOverflow = 'wrap' | 'scroll';

export interface ButtonGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Selection mode. 'radio' allows single selection, 'checkbox' allows multi. Defaults to 'radio'. */
  mode?: ButtonGroupMode;
  /**
   * Currently selected index (radio) or indices (checkbox). Use `[]` while nothing is chosen, and
   * leave it out when the buttons are plain actions.
   */
  selected?: number | number[];
  /** What is chosen at the start, if the group keeps the choice itself. */
  defaultSelected?: number | number[];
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
  /** Draws a line round each button, in place of the gray fill. Defaults to false. */
  isOutlined?: boolean;
  /**
   * What happens when the buttons don't fit: go on a new line, or scroll sideways. Without it they
   * stay on one line and can stick out.
   */
  overflow?: ButtonGroupOverflow;
  /** Disables the entire group. To disable one button, set `disabled` on that button. */
  disabled?: boolean;
  /** Button elements to render inside the group. */
  children?: React.ReactNode;
  /** Additional class names applied to the root element. */
  className?: string;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

function isSelected(index: number, selected: number | number[] | undefined): boolean | undefined {
  if (selected === undefined) return undefined;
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
    selected: selectedProp,
    defaultSelected,
    onChange,
    isOutlined = false,
    size = 'default',
    shape = 'default',
    kind = 'secondary',
    disabled = false,
    overflow,
    children,
    className,
    ...rest
  },
  ref
) {
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = selectedProp ?? ownSelected;
  const keepsChoice = selectedProp === undefined && defaultSelected !== undefined;

  const choose = (index: number) => {
    if (!keepsChoice) return;
    const chosen = [selected ?? []].flat();
    if (mode === 'radio') setOwnSelected(index);
    else setOwnSelected(chosen.includes(index) ? chosen.filter((other) => other !== index) : [...chosen, index]);
  };

  const rootClasses = [
    'superui-button-group',
    isOutlined && 'superui-button-group--outlined',
    kind === 'minimal' && 'superui-button-group--no-padding',
    shape === 'pill' && 'superui-button-group--pill',
    overflow === 'wrap' && 'superui-button-group--wrap',
    overflow === 'scroll' && 'superui-button-group--scroll superui-scroll-row',
    disabled && 'superui-button-group--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div role="group" {...rest} ref={ref} className={rootClasses}>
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
            if (event.defaultPrevented) return;
            choose(index);
            onChange?.(event, index);
          },
        });
      })}
    </div>
  );
});

export { ButtonGroup };
export default ButtonGroup;
