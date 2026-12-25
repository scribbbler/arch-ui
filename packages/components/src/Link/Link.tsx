import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { OpenInNewIcon } from "@superuikit/icons/OpenInNewIcon";
import "./Link.css";

type LinkVariant = "default" | "subtle" | "inverse";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The URL the link points to. */
  href: string;
  /** When true, appends ' (opens in new tab)' to aria-label. Does NOT auto-set target. */
  external?: boolean;
  /** Color variant. Default: 'default'. */
  variant?: LinkVariant;
  /** When true, the underline animates in on hover. Defaults to false. */
  animateUnderline?: boolean;
  /** Link label content. */
  children?: ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      href,
      external = false,
      variant = "default",
      animateUnderline = false,
      className,
      children,
      "aria-label": ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const classes = [
      "superui-link",
      `superui-link--${variant}`,
      animateUnderline ? "superui-link--animate-underline" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const resolvedAriaLabel =
      external && ariaLabel
        ? `${ariaLabel} (opens in new tab)`
        : external && typeof children === "string"
        ? `${children} (opens in new tab)`
        : external
        ? undefined
        : ariaLabel;

    const externalAriaDescription = external && !resolvedAriaLabel
      ? "(opens in new tab)"
      : undefined;

    return (
      <a
        ref={ref}
        href={href}
        className={classes}
        aria-label={resolvedAriaLabel}
        aria-description={externalAriaDescription}
        {...rest}
      >
        {children}
        {external && (
          <OpenInNewIcon className="superui-link__external-icon" size={16} />
        )}
      </a>
    );
  },
);

Link.displayName = "Link";

export { Link };
