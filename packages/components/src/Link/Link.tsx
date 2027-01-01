import { forwardRef, type AnchorHTMLAttributes, type ElementType, type ReactNode } from "react";
import { OpenInNewIcon } from "@superuikit/icons/OpenInNewIcon";
import { useWords } from "../Locale/useWords";
import { DEFAULT_LABELS, type LinkLabels } from "./Link.labels";
import "./Link.css";
import '../page-styles/pageStyles.css';

type LinkVariant = "default" | "subtle" | "inverse";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The URL the link points to. */
  href: string;
  /** The link of your router. Defaults to a plain link. */
  linkComponent?: ElementType;
  /** Adds the icon for a link to another place. With target="_blank" it also tells screen readers about the new tab. Does NOT set target. */
  external?: boolean;
  /** Color variant. Default: 'default'. */
  variant?: LinkVariant;
  /** The line grows in under the mouse, and there is none before. Touch screens always show it. Not for links inside a sentence. */
  animateUnderline?: boolean;
  /** Your own words, for example in another language. */
  labels?: Partial<LinkLabels>;
  /** Link label content. */
  children?: ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      href,
      linkComponent: LinkTag = "a",
      external = false,
      variant = "default",
      animateUnderline = false,
      labels,
      className,
      children,
      target,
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

    const { opensInNewTab } = useWords('link', DEFAULT_LABELS, labels);
    const saysNewTab = external && target?.toLowerCase() === "_blank";
    const name = ariaLabel ?? (typeof children === "string" ? children : undefined);

    return (
      <LinkTag
        ref={ref}
        href={href}
        target={target}
        className={classes}
        aria-label={saysNewTab && name ? `${name} ${opensInNewTab}` : ariaLabel}
        aria-description={saysNewTab && !name ? opensInNewTab : undefined}
        {...rest}
      >
        {children}
        {external && (
          <OpenInNewIcon className="superui-link__external-icon" />
        )}
      </LinkTag>
    );
  },
);

Link.displayName = "Link";

export { Link };
