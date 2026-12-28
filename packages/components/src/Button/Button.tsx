import React, { forwardRef, ElementType, ComponentPropsWithRef } from 'react';
import { getOwnColorStyle, OWN_COLORS_PRESSABLE_CLASS, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import type { Accent } from '../Theme';
import '../page-styles/pageStyles.css';
import './Button.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ButtonKind =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'minimal'
  | 'dangerPrimary'
  | 'dangerSecondary'
  | 'dangerTertiary';

export type ButtonSize = 'xxsmall' | 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';
export type ButtonShape = 'default' | 'pill' | 'round' | 'circle' | 'square';

/** Enum-like constants for button props. */
export const KIND = {
  primary: 'primary',
  secondary: 'secondary',
  tertiary: 'tertiary',
  minimal: 'minimal',
  dangerPrimary: 'dangerPrimary',
  dangerSecondary: 'dangerSecondary',
  dangerTertiary: 'dangerTertiary',
} as const;

export const SIZE = {
  xxsmall: 'xxsmall',
  xsmall: 'xsmall',
  small: 'small',
  medium: 'medium',
  large: 'large',
  xlarge: 'xlarge',
} as const;

export const SHAPE = {
  medium: 'medium',
  pill: 'pill',
  round: 'round',
  circle: 'circle',
  square: 'square',
} as const;

/**
 * PolymorphicRef — resolves the ref type for the rendered element.
 */
type PolymorphicRef<E extends ElementType> = ComponentPropsWithRef<E>['ref'];

/**
 * BaseButtonProps — the component's own prop surface, independent of the
 * underlying element.
 */
export interface BaseButtonProps {
  /** Visual style. Defaults to 'primary'. */
  kind?: ButtonKind;
  /** Size. 'xxsmall' is for tight tools used with a mouse, 'xlarge' for screens seen from afar. Defaults to 'medium'. */
  size?: ButtonSize;
  /** Shape of the button. Defaults to 'default'. */
  shape?: ButtonShape;
  /**
   * For a button that turns something on and off. Screen readers say whether it is on, so give
   * `false` too when it's off. Leave it out for every other button.
   */
  isSelected?: boolean;
  /** Disables the button. */
  disabled?: boolean;
  /** Shows a spinner and disables the button. Sets aria-busy. */
  isLoading?: boolean;
  /** Visible label to display while loading. Replaces children. */
  loadingText?: string;
  /** A helper rendered at the start of the button. */
  startEnhancer?: React.ReactNode;
  /** A helper rendered at the end of the button. */
  endEnhancer?: React.ReactNode;
  /**
   * Puts a solid background and a soft edge behind the button, for use on a photo or a map.
   */
  hasBackground?: boolean;
  /**
   * Your own background and text color for this one button, instead of those of `kind`. For every
   * button in a brand color, set the accent of the theme.
   */
  colors?: OwnColors;
  /**
   * An accent color for this one button: a full color for `primary`, a soft one for `secondary`,
   * and colored words for the quiet kinds. `true` takes the accent of the theme around it, and a
   * name another one. 'black' makes a neutral button in a colored section. The danger kinds stay red.
   */
  accent?: Accent | true;
  /** Stretches button to 100% container width. */
  fullWidth?: boolean;
  /** HTML button type. Defaults to 'button'. */
  type?: 'button' | 'submit' | 'reset';
  /** Additional class names. */
  className?: string;
  /** Button label content. */
  children?: React.ReactNode;
  /** Click handler. */
  onClick?: React.MouseEventHandler;
}

/**
 * ButtonProps — merges BaseButtonProps with the underlying element's props
 * (excluding collisions), plus the polymorphic `as` prop.
 */
export type ButtonProps<E extends ElementType = 'button'> = BaseButtonProps & {
  /** The element or component to render. Defaults to 'button'. */
  as?: E;
} & Omit<ComponentPropsWithRef<E>, keyof BaseButtonProps | 'as'>;

/* ─── Kind → CSS class mapping ───────────────────────────────────────────────── */

const kindClassMap: Record<ButtonKind, string> = {
  primary: 'superui-button--primary',
  secondary: 'superui-button--secondary',
  tertiary: 'superui-button--tertiary',
  minimal: 'superui-button--minimal',
  dangerPrimary: 'superui-button--danger-primary',
  dangerSecondary: 'superui-button--danger-secondary',
  dangerTertiary: 'superui-button--danger-tertiary',
};

const sizeClassMap: Record<ButtonSize, string> = {
  xxsmall: 'superui-button--xxsmall',
  xsmall: 'superui-button--xsmall',
  small: 'superui-button--small',
  medium: 'superui-button--medium',
  large: 'superui-button--large',
  xlarge: 'superui-button--xlarge',
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

type ButtonComponent = <E extends ElementType = 'button'>(
  props: ButtonProps<E> & { ref?: PolymorphicRef<E> }
) => React.ReactElement | null;

/**
 * Button
 *
 * A polymorphic, accessible button component. Always renders a `<button>` by
 * default; pass `as="a"` (or any element / component) to change the root element
 * while keeping the visual style.
 *
 * @example
 * <Button kind="primary" size="medium" onClick={handleSave}>Save</Button>
 * <Button as="a" href="/profile" kind="tertiary">View profile</Button>
 * <Button isLoading loadingText="Saving…">Save</Button>
 */
const Button = forwardRef(function Button(
  {
    as,
    kind = 'primary',
    size = 'medium',
    shape = 'default',
    isSelected,
    disabled = false,
    isLoading = false,
    loadingText,
    startEnhancer,
    endEnhancer,
    hasBackground = false,
    colors,
    accent,
    fullWidth = false,
    type = 'button',
    className,
    children,
    onClick,
    ...rest
  }: ButtonProps,
  ref: React.ForwardedRef<HTMLButtonElement>
) {
  const Tag = (as ?? 'button') as ElementType;
  const isDisabled = disabled || isLoading;
  const rootRef = useOwnColorCheck('Button', colors, ref);

  const classes = [
    'superui-button',
    kindClassMap[kind],
    sizeClassMap[size],
    shape !== 'default' && `superui-button--shape-${shape}`,
    isSelected && 'superui-button--selected',
    isLoading && 'superui-button--loading',
    hasBackground && 'superui-button--on-photo',
    accent && 'superui-button--accent',
    colors && `superui-button--own-colors ${OWN_COLORS_PRESSABLE_CLASS}`,
    fullWidth && 'superui-button--full-width',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  /* Only pass `type` when rendering a <button> element to avoid invalid HTML. */
  const typeAttr = Tag === 'button' ? type : undefined;

  const label = isLoading && loadingText ? loadingText : children;

  /* The attribute would take the focus away from the button that people just pressed, so while
     it loads, only assistive technology hears that it is disabled, and its click is stopped. */
  const isDisabledElement = isDisabled && (Tag !== 'button' || !disabled);
  const elementProps: Record<string, unknown> = { ...rest };

  /* Without an address, no key, menu or assistive technology can follow the link. The role
     and the tab stop came with the address, so set them here. A component such as a router
     link may need its address, so that one keeps it, and only its click is stopped. */
  if (isDisabledElement && typeof Tag === 'string' && elementProps.href !== undefined) {
    delete elementProps.href;
    elementProps.role ??= 'link';
    elementProps.tabIndex ??= 0;
  }

  /* Pressing Enter on a link or in a form is a click too, and so is a press by assistive technology. */
  const stopClick = (event: React.MouseEvent) => event.preventDefault();

  return (
    <Tag
      {...elementProps}
      ref={rootRef}
      type={typeAttr}
      className={classes}
      style={getOwnColorStyle(colors, elementProps.style as React.CSSProperties)}
      disabled={Tag === 'button' ? disabled : undefined}
      aria-disabled={isDisabledElement ? true : undefined}
      aria-busy={isLoading ? true : undefined}
      data-own-accent={typeof accent === 'string' ? accent : undefined}
      aria-pressed={isSelected ?? elementProps['aria-pressed']}
      onClick={isDisabledElement ? stopClick : isDisabled ? undefined : onClick}
    >
      {isLoading ? (
        <>
          <span
            className="superui-button__spinner"
            role="presentation"
            aria-hidden="true"
          />
          {label && (
            <span className="superui-button__label">{label}</span>
          )}
        </>
      ) : (
        <>
          {startEnhancer && (
            <span className="superui-button__enhancer superui-button__enhancer--start" aria-hidden="true">
              {startEnhancer}
            </span>
          )}
          {label && (
            <span className="superui-button__label">{label}</span>
          )}
          {endEnhancer && (
            <span className="superui-button__enhancer superui-button__enhancer--end" aria-hidden="true">
              {endEnhancer}
            </span>
          )}
        </>
      )}
    </Tag>
  );
}) as ButtonComponent;

export { Button };
export default Button;
