import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { asIs, createLayoutVars, tokenVar, type Responsive } from "../responsive/responsive";
import "./Box.css";

/* Every token prop also takes a value for each screen size. */
type Token = Responsive<string>;
/** The name of a size token, 'full' for all the room there is, or 'fit' for as much as the content needs. */
type Size = Responsive<string>;
/** The name of a spacing token, or '0' for right at the edge. */
type Place = Responsive<string>;

const sizeValue = (name: string) => (name === "full" ? "100%" : name === "fit" ? "fit-content" : tokenVar(name));
const placeValue = (name: string) => (name === "0" ? "0" : tokenVar(name));

export interface BoxProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className" | "color"> {
  /** Spacing token for all-sides padding. */
  padding?: Token;
  /** Spacing token for inline (horizontal) padding. */
  paddingX?: Token;
  /** Spacing token for block (vertical) padding. */
  paddingY?: Token;
  /** Spacing token for all-sides margin. */
  margin?: Token;
  /** Spacing token for inline (horizontal) margin. */
  marginX?: Token;
  /** Spacing token for block (vertical) margin. */
  marginY?: Token;
  /** Color token for background. */
  background?: Token;
  /** Color token for the text. Pick one that is easy to read on the background. */
  color?: Token;
  /** Color token for border. Sets border-width to default when provided. */
  border?: Token;
  /** Radius token for border-radius. */
  radius?: Token;
  /** Shadow token for box-shadow. */
  shadow?: Token;
  /** Size token for the width, or 'full' or 'fit'. */
  width?: Size;
  /** The most it can be wide. */
  maxWidth?: Size;
  /** Size token for the height, or 'full' or 'fit'. Text can need more, so prefer `minHeight`. */
  height?: Size;
  /** The least it is high. */
  minHeight?: Size;
  /** The most it can be high. */
  maxHeight?: Size;
  /** How it is placed. 'relative' is also what a box inside with 'absolute' counts from. */
  position?: Responsive<"static" | "relative" | "absolute" | "sticky" | "fixed">;
  /** Space to each edge of what it is placed in: a spacing token, or '0'. Needs `position`. */
  top?: Place;
  bottom?: Place;
  /** The side where a line of text starts. */
  start?: Place;
  /** The side where a line of text ends. */
  end?: Place;
  /** Layer token, such as 'z-semantic-raised'. Needs `position`. */
  zIndex?: Token;
  /** Things inside follow the width of this box, not of the screen. */
  isContainer?: boolean;
  /** HTML element to render. Default: 'div'. */
  as?: ElementType;
  /** Content. */
  children?: ReactNode;
  /** Additional class name. */
  className?: string;
}

const Box = forwardRef<HTMLElement, BoxProps>(
  (
    {
      padding,
      paddingX,
      paddingY,
      margin,
      marginX,
      marginY,
      background,
      color,
      border,
      radius,
      shadow,
      width,
      maxWidth,
      height,
      minHeight,
      maxHeight,
      position,
      top,
      bottom,
      start,
      end,
      zIndex,
      isContainer = false,
      as: Component = "div",
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const vars = createLayoutVars();
    vars.set("--box-padding", padding, tokenVar, "0");
    vars.set("--box-padding-x", paddingX, tokenVar, "var(--box-padding, 0)");
    vars.set("--box-padding-y", paddingY, tokenVar, "var(--box-padding, 0)");
    vars.set("--box-margin", margin, tokenVar, "0");
    vars.set("--box-margin-x", marginX, tokenVar, "var(--box-margin, 0)");
    vars.set("--box-margin-y", marginY, tokenVar, "var(--box-margin, 0)");
    vars.set("--box-background", background, tokenVar, "transparent");
    vars.set("--box-border", border, tokenVar, "transparent");
    if (border) vars.set("--box-border-width", "border-width-default", tokenVar, "0");
    vars.set("--box-radius", radius, tokenVar, "0");
    vars.set("--box-shadow", shadow, tokenVar, "none");
    vars.set("--box-color", color, tokenVar, "inherit");
    vars.set("--box-width", width, sizeValue, "auto");
    vars.set("--box-max-width", maxWidth, sizeValue, "none");
    vars.set("--box-height", height, sizeValue, "auto");
    vars.set("--box-min-height", minHeight, sizeValue, "auto");
    vars.set("--box-max-height", maxHeight, sizeValue, "none");
    vars.set("--box-position", position, asIs, "static");
    vars.set("--box-top", top, placeValue, "auto");
    vars.set("--box-bottom", bottom, placeValue, "auto");
    vars.set("--box-start", start, placeValue, "auto");
    vars.set("--box-end", end, placeValue, "auto");
    vars.set("--box-z-index", zIndex, tokenVar, "auto");

    /* Only with these props, so a class of your own can still set the same things. */
    const isSized = [width, maxWidth, height, minHeight, maxHeight].some((value) => value !== undefined);

    return (
      <Component
        ref={ref}
        className={vars.className(
          "superui-box",
          background !== undefined && "superui-box--filled",
          color !== undefined && "superui-box--colored",
          isSized && "superui-box--sized",
          position !== undefined && "superui-box--placed",
          isContainer && "superui-box--container",
          className,
        )}
        style={vars.style(style)}
        {...rest}
      >
        {children}
      </Component>
    );
  },
);

Box.displayName = "Box";

export { Box };
