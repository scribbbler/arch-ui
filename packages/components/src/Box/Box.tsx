import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { createLayoutVars, tokenVar, type Responsive } from "../responsive/responsive";
import "./Box.css";

/* Every token prop also takes a value for each screen size. */
type Token = Responsive<string>;

export interface BoxProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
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
  /** Color token for border. Sets border-width to default when provided. */
  border?: Token;
  /** Radius token for border-radius. */
  radius?: Token;
  /** Shadow token for box-shadow. */
  shadow?: Token;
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
      border,
      radius,
      shadow,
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

    return (
      <Component
        ref={ref}
        className={vars.className("superui-box", isContainer && "superui-box--container", className)}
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
