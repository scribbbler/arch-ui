import { forwardRef, useCallback, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { GroupError, useGroupState } from '../field/GroupError';
import { useFormReset } from '../field/useFormReset';
import { TileGroupContext, type TileGroupContextValue } from './tileGroupContext';
import './TileGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

interface BaseTileGroupProps {
  /** What people choose. Shown above the tiles. */
  legend: ReactNode;
  /** Name in a form. Each chosen tile sends its value. */
  name?: string;
  /** Disables every tile. Also inherited from FormControl. */
  disabled?: boolean;
  /** Adds a star to the legend. When people pick one, the form can't be sent without it. */
  required?: boolean;
  /** Says what is wrong, and gives every tile a red outline. */
  errorMessage?: ReactNode;
  /** Tiles, each with a `value`. */
  children?: ReactNode;
  className?: string;
}

interface OneTileProps {
  /** People can pick several tiles. Defaults to false. */
  multiple?: false;
  /** The `value` of the chosen tile. */
  value?: string;
  /** The tile to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with the `value` of the chosen tile. */
  onChange?: (value: string) => void;
}

interface SeveralTilesProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

export type TileGroupProps = BaseTileGroupProps & (OneTileProps | SeveralTilesProps);

const toList = (value: string | string[] | undefined) =>
  value === undefined || value === '' ? [] : [value].flat();

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * TileGroup
 *
 * Lets people pick one or several tiles. The tiles are real radios or checkboxes.
 *
 * @example
 * <TileGroup legend="Class" value={course} onChange={setCourse}>
 *   <Tile value="wheel" label="Wheel throwing" />
 *   <Tile value="hand" label="Hand building" />
 * </TileGroup>
 */
const TileGroup = forwardRef<HTMLFieldSetElement, TileGroupProps>(function TileGroup(props, ref) {
  const {
    legend,
    name: nameProp,
    disabled: disabledProp,
    required: requiredProp,
    errorMessage,
    children,
    className,
    multiple = false,
    value,
    defaultValue,
  } = props;
  /* `multiple` says which of the two kinds of value it takes. */
  const onChange = props.onChange as ((value: string | string[]) => void) | undefined;

  const id = useId();
  const name = nameProp ?? id;
  const { disabled, required, invalid, describedBy } = useGroupState({
    id,
    disabled: disabledProp,
    required: requiredProp,
    errorMessage,
  });

  const groupRef = useRef<HTMLFieldSetElement>(null);
  useImperativeHandle(ref, () => groupRef.current as HTMLFieldSetElement, []);
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value ?? ownValue;
  const values = useMemo(() => toList(current), [current]);

  useFormReset(groupRef, () => {
    /* The browser goes back to what it had at first, and React doesn't notice. */
    for (const tile of groupRef.current?.querySelectorAll<HTMLInputElement>('.superui-tile__input') ?? []) {
      tile.checked = values.includes(tile.value);
    }
    setOwnValue(defaultValue);
  });

  const onToggle = useCallback(
    (option: string, checked: boolean) => {
      const others = values.filter((other) => other !== option);
      const next = multiple ? (checked ? [...others, option] : others) : option;
      setOwnValue(next);
      onChange?.(next);
    },
    [multiple, onChange, values]
  );

  const context = useMemo<TileGroupContextValue>(
    () => ({ multiple, name, values, onToggle, disabled, invalid, required }),
    [multiple, name, values, onToggle, disabled, invalid, required]
  );

  return (
    <TileGroupContext.Provider value={context}>
      <fieldset
        ref={groupRef}
        className={['superui-tile-group', className].filter(Boolean).join(' ')}
        disabled={disabled}
        aria-describedby={describedBy}
        {...(!multiple && {
          role: 'radiogroup',
          'aria-required': required || undefined,
          'aria-invalid': invalid || undefined,
        })}
      >
        <legend
          className="superui-tile-group__legend"
          data-required={required ? 'true' : undefined}
        >
          {legend}
        </legend>
        <div className="superui-tile-group__items">{children}</div>
        <GroupError id={id}>{errorMessage}</GroupError>
      </fieldset>
    </TileGroupContext.Provider>
  );
});

export { TileGroup };
export default TileGroup;
