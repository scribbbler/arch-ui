import {
  forwardRef,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
  type SVGProps,
} from "react";
import "./icons.css";

export type IconSize = 16 | 20 | 24;

export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Icon size in pixels. Default 24. */
  size?: IconSize;
  /** Icon color. Defaults to currentColor. */
  color?: string;
  /** Accessible label. Required for standalone (non-decorative) use. */
  "aria-label"?: string;
  /** Whether this icon should flip horizontally in RTL layouts. */
  rtl?: boolean;
  /**
   * Show the filled drawing instead of the outlined one. Default false.
   * Some icons, such as SearchIcon, look the same either way.
   */
  filled?: boolean;
}

export type BaseIconProps = Omit<IconProps, "filled"> & { children: ReactNode };

/**
 * Base SVG wrapper. Every icon component renders through this.
 * The drawing uses `fill`, on a 24-unit grid unless `viewBox` is set.
 */
const Icon: ForwardRefExoticComponent<
  BaseIconProps & RefAttributes<SVGSVGElement>
> = forwardRef<SVGSVGElement, BaseIconProps>(
  (
    {
      size = 24,
      color = "currentColor",
      "aria-label": ariaLabel,
      rtl = false,
      children,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={color}
        aria-hidden={ariaLabel ? undefined : true}
        aria-label={ariaLabel}
        role={ariaLabel ? "img" : undefined}
        className={`superui-icon${rtl ? " superui-icon--rtl" : ""}${className ? ` ${className}` : ""}`}
        style={style}
        {...rest}
      >
        {children}
      </svg>
    );
  },
);

Icon.displayName = "Icon";

export { Icon };
