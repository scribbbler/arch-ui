import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { asIs, createLayoutVars, type Responsive } from "../responsive/responsive";
import "./Grid.css";

export interface GridItemProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
  /** How many columns it takes, or 'full' for the whole row. Never more than the grid has. Default: 1. */
  span?: Responsive<number | "full">;
  /** How many columns to leave empty before it. Default: 0. */
  skip?: Responsive<number>;
  /** Takes it off the page, also for screen readers. */
  hide?: Responsive<boolean>;
  /**
   * Moves it: lower numbers come first. Default: 0. Only the look changes. It is still read,
   * and reached with Tab, in the order of the code.
   */
  order?: Responsive<number>;
  /** Where this one sits when something else in the row is higher. Default: what the grid says. */
  align?: Responsive<"start" | "center" | "end" | "stretch" | "baseline">;
  /** HTML element to render. Default: 'div'. */
  as?: ElementType;
  /** Content. */
  children?: ReactNode;
  /** Additional class name. */
  className?: string;
}

const hasFull = (span: GridItemProps["span"]) =>
  span === "full" || (typeof span === "object" && Object.values(span).includes("full"));

/**
 * GridItem
 *
 * Something in a Grid that takes more than one column, or moves with the screen size.
 * Things that take one column don't need it.
 *
 * @example
 * <Grid columns={{ base: 1, large: 12 }} gap="spacing-layout-content-gap">
 *   <GridItem span={8}>Product</GridItem>
 *   <GridItem span={3} skip={1}>Price</GridItem>
 * </Grid>
 */
const GridItem = forwardRef<HTMLElement, GridItemProps>(function GridItem(
  { span, skip, hide, order, align, as: Component = "div", className, style, children, ...rest },
  ref,
) {
  const vars = createLayoutVars();
  vars.set("--grid-item-span", span, (count) => (count === "full" ? "12" : String(count)), "1");
  if (hasFull(span)) {
    const own = "span var(--superui-grid-item-total)";
    vars.set("--grid-item-column", span, (count) => (count === "full" ? "1 / -1" : own), own);
  }
  vars.set("--grid-item-skip", skip, asIs, "0");
  vars.set("--grid-item-display", hide, (isHidden) => (isHidden ? "none" : "block"), "block");
  vars.set("--grid-item-order", order, asIs, "0");
  vars.set("--grid-item-align", align, asIs, "auto");

  return (
    <Component
      ref={ref}
      className={vars.className("superui-grid-item", align !== undefined && "superui-grid-item--aligned", className)}
      style={vars.style(style)}
      {...rest}
    >
      {children}
    </Component>
  );
});

GridItem.displayName = "GridItem";

export { GridItem };
