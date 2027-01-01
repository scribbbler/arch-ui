import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { asIs, createLayoutVars, tokenVar, type Responsive } from "../responsive/responsive";
import "./Stack.css";

export interface StackProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
  /** Spacing token for gap between children. */
  gap?: Responsive<string>;
  /** Cross-axis alignment. */
  align?: Responsive<"start" | "center" | "end" | "stretch">;
  /** Main-axis alignment. */
  justify?: Responsive<"start" | "center" | "end" | "space-between">;
  /**
   * Which way things go. `{ base: "column", medium: "row" }` puts them next to each other
   * from 600px. The reversed ones change only the look: they are still read, and reached
   * with Tab, in the order of the code.
   */
  direction?: Responsive<"column" | "column-reverse" | "row" | "row-reverse">;
  /** HTML element to render. */
  as?: ElementType;
  /** Content. */
  children?: ReactNode;
  /** Additional class name. */
  className?: string;
}

const Stack = forwardRef<HTMLElement, StackProps>(
  (
    {
      gap,
      align,
      justify,
      direction,
      as: Component = "div",
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const vars = createLayoutVars();
    vars.set("--stack-gap", gap, tokenVar, "normal");
    vars.set("--stack-align", align, asIs, "stretch");
    vars.set("--stack-justify", justify, asIs, "start");
    vars.set("--stack-direction", direction, asIs, "column");

    return (
      <Component
        ref={ref}
        className={vars.className("superui-stack", className)}
        style={vars.style(style)}
        {...rest}
      >
        {children}
      </Component>
    );
  },
);

Stack.displayName = "Stack";

export { Stack };
