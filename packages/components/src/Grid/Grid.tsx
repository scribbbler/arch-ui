import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { asIs, createLayoutVars, tokenVar, type Responsive, type ScreenSize } from "../responsive/responsive";
import "./Grid.css";

/** The first names of the screen sizes. They still work: sm is small, md is large, lg is xlarge, xl is xxlarge. */
interface OldScreenSizes {
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export interface GridProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
  /** How many columns, up to 12, or 'auto' for as many as fit. Also takes a value for each screen size. */
  columns?: Responsive<number | "auto"> | (OldScreenSizes & { base?: number });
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

function withNewNames(columns: NonNullable<GridProps["columns"]>): Responsive<number | "auto"> {
  if (typeof columns !== "object") return columns;
  const { sm, md, lg, xl, ...sizes } = columns as OldScreenSizes & Partial<Record<ScreenSize, number | "auto">>;
  return {
    ...sizes,
    ...(sm && { small: sm }),
    ...(md && { large: md }),
    ...(lg && { xlarge: lg }),
    ...(xl && { xxlarge: xl }),
  };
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
    const sizes = withNewNames(columns);
    vars.set("--grid-columns", sizes, columnsValue, columnsValue(1));
    /* So an item can't be wider than the grid. With 'auto' nobody knows, so 12. */
    vars.set("--grid-count", sizes, (count) => (count === "auto" ? "12" : String(count)), "1");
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
