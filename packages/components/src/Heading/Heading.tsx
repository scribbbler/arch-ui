import {
  createContext,
  forwardRef,
  useContext,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import "./Heading.css";
import '../page-styles/pageStyles.css';

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingSize = "xxlarge" | "xlarge" | "large" | "medium" | "small" | "xsmall";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * Semantic heading level (h1–h6). Controls HTML element. Default: 1, and one more for every
   * HeadingSection around it.
   */
  level?: HeadingLevel;
  /** Visual typography scale size. Independent of level. */
  size?: HeadingSize;
  /** Makes every letter and digit equally wide, so amounts line up under each other. */
  isMono?: boolean;
  /** Semantic text color token name. Default: 'color-text-default'. */
  color?: string;
  /** Heading content. */
  children?: ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Level by nesting ───────────────────────────────────────────────────────── */

const LevelContext = createContext<HeadingLevel>(1);

export interface HeadingSectionProps {
  children?: ReactNode;
}

/**
 * HeadingSection — headings inside it are one level lower, so a part of a page can move without
 * its headings going wrong. It adds no element of its own. A `level` on a Heading still wins.
 */
export function HeadingSection({ children }: HeadingSectionProps) {
  const level = useContext(LevelContext);
  return (
    <LevelContext.Provider value={Math.min(level + 1, 6) as HeadingLevel}>
      {children}
    </LevelContext.Provider>
  );
}

const LEVEL_DEFAULT_SIZE_MAP: Record<HeadingLevel, HeadingSize> = {
  1: "xxlarge",
  2: "xlarge",
  3: "large",
  4: "medium",
  5: "small",
  6: "xsmall",
};

const SIZE_TOKEN_MAP: Record<HeadingSize, string> = {
  xxlarge: "typography-scale-heading-xxlarge",
  xlarge: "typography-scale-heading-xlarge",
  large: "typography-scale-heading-large",
  medium: "typography-scale-heading-medium",
  small: "typography-scale-heading-small",
  xsmall: "typography-scale-heading-xsmall",
};

const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      level: ownLevel,
      size,
      color = "color-text-default",
      isMono = false,
      className,
      children,
      style,
      ...rest
    },
    ref,
  ) => {
    const nestedLevel = useContext(LevelContext);
    const level = ownLevel ?? nestedLevel;
    const resolvedSize = size ?? LEVEL_DEFAULT_SIZE_MAP[level];
    const scaleToken = SIZE_TOKEN_MAP[resolvedSize];

    const cssVars = {
      "--heading-font-size": `var(--${scaleToken}-font-size)`,
      "--heading-line-height": `var(--${scaleToken}-line-height)`,
      "--heading-letter-spacing": `var(--${scaleToken}-letter-spacing)`,
      "--heading-font-weight": `var(--${scaleToken}-font-weight)`,
      "--heading-color": `var(--${color})`,
      ...style,
    } as CSSProperties;

    const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

    const classes = ["superui-heading", isMono && "superui-heading--mono", className].filter(Boolean).join(" ");

    return (
      <Tag ref={ref} className={classes} style={cssVars} {...rest}>
        {children}
      </Tag>
    );
  },
);

Heading.displayName = "Heading";

export { Heading };
