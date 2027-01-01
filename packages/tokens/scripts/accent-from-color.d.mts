export type AccentPart =
  | 'fill'
  | 'fill-text'
  | 'fill-hover'
  | 'fill-active'
  | 'layer-hover'
  | 'layer-active'
  /** The main button on a picture. The six built-in accents use their fill, and black uses white. */
  | 'photo-fill'
  | 'photo-fill-text'
  | 'control'
  | 'control-hover'
  | 'control-active'
  | 'subtle'
  | 'subtle-text'
  | 'text'
  | 'text-hover'
  | 'text-active'
  | 'border'
  | 'focus';

export type AccentValues = Record<AccentPart, string>;

/** Makes a full accent from a solid hex, rgb(), hsl() or oklch() color. Throws on anything else. */
export function accentFromColor(color: string): { light: AccentValues; dark: AccentValues };

/** Writes the accent as a rule for `[data-accent]`, and for `[data-own-accent]` on a single element. */
export function accentToCSS(
  accent: { light: AccentValues; dark: AccentValues },
  name?: string
): string;
