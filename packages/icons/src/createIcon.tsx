import {
  forwardRef,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import { Icon, type IconProps } from "./Icon.js";

export type IconComponent = ForwardRefExoticComponent<
  IconProps & RefAttributes<SVGSVGElement>
>;

const DEFAULT_VIEW_BOX = "0 0 24 24";

export interface IconDefinition {
  /** Display name, such as "SearchIcon". */
  name: string;
  /** Path data for the outlined drawing. */
  outlined: string;
  /** Path data for the filled drawing. Left out when both drawings are identical. */
  filled?: string;
  /** Mirror the icon in right-to-left layouts. */
  rtl?: boolean;
  /** Defaults to a 24-unit grid. */
  viewBox?: string;
}

/**
 * Builds an icon component from path data. Every icon in this package is made with it,
 * and you can use it to add an icon that Google does not have.
 */
export function createIcon({
  name,
  outlined,
  filled,
  rtl,
  viewBox = DEFAULT_VIEW_BOX,
}: IconDefinition): IconComponent {
  const IconFromPath = forwardRef<SVGSVGElement, IconProps>(
    ({ filled: isFilled = false, ...rest }, ref) => (
      <Icon ref={ref} rtl={rtl} viewBox={viewBox} {...rest}>
        <path d={isFilled && filled ? filled : outlined} />
      </Icon>
    ),
  );
  IconFromPath.displayName = name;
  return IconFromPath;
}
