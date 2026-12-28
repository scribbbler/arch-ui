import type { ReactElement } from 'react';

export type Side = 'top' | 'bottom' | 'start' | 'end';
/** Required is what the component can't work without, also for people with a screen reader. */
export type Need = 'required' | 'optional';

/** One part of a component, and where its name goes. */
export interface AnatomyPart {
  /** The same part has the same name on every page, such as "Label" or "Leading icon". */
  name: string;
  /** Decides the color, and the word under the name. */
  need: Need;
  /** What it is for, in one short sentence. */
  use: string;
  /** A selector for the part in the drawn component. The first match counts. */
  find: string;
  /**
   * The side of the component that the name goes on. Without it the part is only in the table,
   * such as the container, which is always there.
   */
  side?: Side;
  /** The side for its number on a narrow screen, when the component puts it somewhere else there. */
  narrowSide?: Side;
  /**
   * A line of text gets an outline around its words, and everything else around its whole box. This
   * says it for a part where the other one is better, such as a badge or a field with words in it.
   */
  outline?: 'words' | 'box';
  /** Several elements are one part, so the outline goes around all of them. */
  isEvery?: boolean;
  /** Draws a bar along the side instead of an outline. For a part that holds other parts. */
  isGroup?: boolean;
  /**
   * The part touches the next one, like two buttons in one set, or it is too small for an outline.
   * Only a line points into it.
   */
  isJoined?: boolean;
}

/**
 * What a size is of: how high or wide the part is, the space inside it on one side, the space between
 * its first two children, or its last two, how round its corner is, or all of it, such as an icon. Four
 * more: a line of `text`, the space `before` or `after` the part, up to the edge of the box it is in,
 * and `rest`, the padding at the end that the part behind it leaves free.
 */
export type Area =
  | 'height'
  | 'width'
  | Side
  | 'gap'
  | 'lastGap'
  | 'corner'
  | 'whole'
  | 'text'
  | 'before'
  | 'after'
  | 'rest';

/** One size of a component. The number comes from its CSS, and is never written here. */
/** What the CSS says about one size: `48px`, from `button-height-medium`. */
export interface MeasuredValue {
  text: string;
  tokens: string[];
}

/** A number of a component. In the picture it has its name and its value, such as "Height 48px". */
export type Measure = {
  /** Such as "Height" or "Side padding", like in the table of sizes. */
  name: string;
  /** The part, with all the classes that decide its size. Both the page and the build look it up. */
  find: string;
  /** The CSS property that sets the size, such as `min-block-size`. */
  property: string;
  /** When the property is a sum: the token in it that this is about. */
  token?: string;
} & (
  | { area: Area; side: Side }
  /** Its name goes under the name of another one, such as the height of a line under the size of its text. */
  | { under: string }
);

/** How a component with its numbers is drawn. */
interface MeasuredDrawing {
  width?: AnatomyDrawing['width'];
  /** The same for all sizes, so people see which one is larger. */
  scale: 'half' | 'real' | 'medium' | 'large' | 'xlarge';
  /** A selector for a dark surface. The lines and the spaces on it are light. */
  darkPart?: string;
}

/** The component of one page with its numbers, when it has only one size. */
export interface MeasureDrawing extends MeasuredDrawing {
  show: () => ReactElement;
  measures: Measure[];
}

/** A number of a component that comes in several sizes. */
export type SizeMeasure = Measure & {
  /** The token for each size, when the component doesn't choose it in its CSS, such as that of its title. */
  tokens?: Record<string, string>;
};

export interface Size {
  name: string;
  value: string;
  /** The component has no class for this size, as it is the usual one. A class with `{size}` is left out then. */
  isPlain?: boolean;
}

/**
 * A component in several sizes. The page gets all of them in a row, a picture of each, and a table.
 * In `find`, `{size}` stands for the value of the size, so everything is written once.
 */
export interface SizeDrawing extends MeasuredDrawing {
  /** From small to large. The page, the pictures and the table all take the names from here. */
  sizes: Size[];
  /** The components whose CSS has the numbers, such as `Input, Button`, when they aren't those of the page. */
  from?: string;
  /** The component in one size, in the row of all sizes. */
  sample: (size: Size) => ReactElement;
  /** Writes the name above each one in that row, for a component that can't show it by itself. */
  hasNames?: boolean;
  /** Puts two beside each other in that row, and one on a phone, for a component that needs the room. */
  isWide?: boolean;
  /** The component in one size, in its picture. */
  show: (size: string) => ReactElement;
  measures: SizeMeasure[];
}

export interface AnatomyDrawing {
  /**
   * Under the component, such as "Icon only". Every drawing has one when there are several. They
   * stand beside each other as long as they fit. The table is about all of them.
   */
  caption?: string;
  /**
   * The lines begin at the edge of the component, and the parts have no outlines. For many rows
   * that each show one kind of thing, where more than one outline would be too much.
   */
  isAtEdge?: boolean;
  /** Above the names at the start and at the end, for what they have in common. */
  columns?: { start: string; end: string };
  /**
   * A selector for the dark surface of a component, such as a black marker. The lines over it are
   * light, as red on black can hardly be seen. In dark mode it is the other way around.
   */
  darkPart?: string;
  /** Always numbers on a phone, when the names fit there but leave too little room for the words. */
  hasPhoneNumbers?: boolean;
  /** The component. Nobody can use it here, so nothing happens. It gets the address of a photo. */
  show: (picture: string) => ReactElement;
  /**
   * A panel opens on top of the whole page, so `show` can't be the real one. It has the same
   * elements and classes, and a test looks for every part in the real one, which goes here.
   */
  real?: () => ReactElement;
  /** How much room the component gets. Without it, it is as wide as it wants to be. */
  width?: 'xxsmall' | 'xsmall' | 'small' | 'medium' | 'large' | 'full';
  /** How much larger it is drawn, so small parts can be told apart. The same for all drawings of a page. */
  scale?: 'half' | 'real' | 'small' | 'medium' | 'large' | 'xlarge';
  parts: AnatomyPart[];
}

/** The drawings of one page. The first ones name every part the page has. */
export type AnatomyData = AnatomyDrawing[];

/**
 * A part of a picture that is not about a component, such as the parts of a page on Typography. It
 * is neither required nor optional, so it has the color of the sizes, and the table says nothing
 * about it.
 */
export type FigurePart = Omit<AnatomyPart, 'need'> & {
  need?: undefined;
  /** Its size or its style, under the name and in the table. */
  detail?: string;
  /** Marks a space instead of an outline. */
  area?: Area;
};
export type FigureData = (Omit<AnatomyDrawing, 'parts'> & { parts: FigurePart[] })[];

/** The components in a drawing can't be used, so nothing happens. */
export const nothing = () => undefined;
