import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { asIs, createLayoutVars, tokenVar, type Responsive } from "../responsive/responsive";
import "./Grid.css";

export interface GridProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
  /** How many columns, up to 12, or 'auto' for as many as fit. Also takes a value for each screen size. */
  columns?: Responsive<number | "auto">;
  /** Spacing token for gap. */
  gap?: Responsive<string>;
  /** Spacing token for row gap. */
  rowGap?: Responsive<string>;
  /** Spacing token for column gap. */
  colGap?: Responsive<string>;
  /**
   * Where things sit in a row when one of them is higher: at the top, in the middle, at the
   * bottom, or as high as the row. Default: "stretch".
   */
  align?: Responsive<"start" | "center" | "end" | "stretch" | "baseline">;
  /** HTML element to render. */
  as?: ElementType;
  /** Content. */
  children?: ReactNode;
  /** Additional class name. */
  className?: string;
}

/** Columns stay as wide as the grid allows. A plain `1fr` grows with a long word or a table, past the edge of a phone. */
function columnsValue(n: number | "auto"): string {
  if (n === "auto") return "repeat(auto-fill, minmax(min(var(--size-column-medium), 100%), 1fr))";
  return `repeat(${n}, minmax(0, 1fr))`;
}

const Grid = forwardRef<HTMLElement, GridProps>(
  (
    {
      columns = 1,
      gap,
      rowGap,
      colGap,
      align,
      as: Component = "div",
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const vars = createLayoutVars();
    vars.set("--grid-columns", columns, columnsValue, columnsValue(1));
    /* So an item can't be wider than the grid. With 'auto' nobody knows, so 12. */
    vars.set("--grid-count", columns, (count) => (count === "auto" ? "12" : String(count)), "1");
    vars.set("--grid-gap", gap, tokenVar, "0px");
    vars.set("--grid-row-gap", rowGap, tokenVar, "var(--grid-gap, 0px)");
    vars.set("--grid-col-gap", colGap, tokenVar, "var(--grid-gap, 0px)");
    vars.set("--grid-align", align, asIs, "stretch");

    return (
      <Component
        ref={ref}
        className={vars.className("superui-grid", align !== undefined && "superui-grid--aligned", className)}
        style={vars.style(style)}
        {...rest}
      >
        {children}
      </Component>
    );
  },
);

Grid.displayName = "Grid";

export { Grid };
