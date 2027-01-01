import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import './typed-field.css';

/* Not part of the public API. Datepicker, Timepicker and TimezonePicker share it. */

/** A button in the field that opens its calendar or list. */
export interface FieldOpener {
  label: string;
  icon: React.ReactNode;
  popup: 'dialog' | 'listbox';
  isOpen: boolean;
  onPress: (button: HTMLElement) => void;
}

export interface TypedFieldProps {
  /** The input. It keeps its own class for size and color. */
  children: React.ReactNode;
  isTyping?: boolean;
  isReadOnly?: boolean;
  /** The icon for loading, complete or incomplete. */
  status?: React.ReactNode;
  /** Name of the button that empties the field, or undefined without one. */
  clear?: string;
  onClear?: () => void;
  opener?: FieldOpener;
}

/** An input with an icon and buttons at its end. The text never runs under them. */
export function TypedField({ children, isTyping, isReadOnly, status, clear, onClear, opener }: TypedFieldProps) {
  const count = [status, clear, opener].filter(Boolean).length;
  const classes = [
    'superui-typed-field',
    isTyping && 'superui-typed-field--typing',
    isReadOnly && 'superui-typed-field--read-only',
    count > 0 && `superui-typed-field--end-${count}`,
  ];
  return (
    <div className={classes.filter(Boolean).join(' ')}>
      {children}
      {count > 0 && (
        <span className="superui-typed-field__end">
          {clear && (
            <Button kind="tertiary" shape="circle" size="xsmall" aria-label={clear} onClick={onClear}>
              <CloseIcon />
            </Button>
          )}
          {status}
          {opener && (
            <Button
              kind="tertiary"
              shape="circle"
              size="xsmall"
              aria-label={opener.label}
              aria-haspopup={opener.popup}
              aria-expanded={opener.isOpen}
              onClick={(event: React.MouseEvent<HTMLButtonElement>) => opener.onPress(event.currentTarget)}
            >
              {opener.icon}
            </Button>
          )}
        </span>
      )}
    </div>
  );
}
