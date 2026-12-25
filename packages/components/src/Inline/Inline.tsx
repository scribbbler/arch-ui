import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { asIs, createLayoutVars, tokenVar, type Responsive } from "../responsive/responsive";
import "./Inline.css";

export interface InlineProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
  /** Spacing token for gap between children. */
  gap?: Responsive<string>;
  /** Cross-axis alignment. */
  align?: Responsive<"start" | "center" | "end" | "stretch" | "baseline">;
  /** Main-axis alignment. */
  justify?: Responsive<"start" | "center" | "end" | "space-between">;
  /** Whether children wrap. Default: true. */
  wrap?: Responsive<boolean>;
  /** HTML element to render. */
  as?: ElementType;
  /** Content. */
  children?: ReactNode;
  /** Additional class name. */
  className?: string;
}

const Inline = forwardRef<HTMLElement, InlineProps>(
  (
    {
      gap,
      align,
      justify,
      wrap = true,
      as: Component = "div",
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const vars = createLayoutVars();
    vars.set("--inline-gap", gap, tokenVar, "normal");
    vars.set("--inline-align", align, asIs, "center");
    vars.set("--inline-justify", justify, asIs, "start");
    if (wrap !== true) vars.set("--inline-wrap", wrap, (canWrap: boolean) => (canWrap ? "wrap" : "nowrap"), "wrap");

    return (
      <Component
        ref={ref}
        className={vars.className("superui-inline", className)}
        style={vars.style(style)}
        {...rest}
      >
        {children}
      </Component>
    );
  },
);

Inline.displayName = "Inline";

export { Inline };
