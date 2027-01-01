import { Label, lineHeightOf, type Box, type Flip } from './Axis';
import { round } from './Slot';
import { measureText, shorten, textWidth } from './text';
import type { PlotSize } from './usePlotSize';

/** Fewer than about four letters say too little, so then there is no name at all. */
const FEWEST_LETTERS = 3.5;

const paddingOf = (size: PlotSize) => size.fontSize / 3;

export interface PlateText {
  lines: string[];
  width: number;
  height: number;
}

/** Fits a name, with a number under it if there is room. Null if not even the name fits. */
export function fitPlate(name: string, number: string, room: { width: number; height: number }, size: PlotSize): PlateText | null {
  const line = lineHeightOf(size);
  const padding = paddingOf(size);
  const width = room.width - padding * 2;
  const widthOf = (text: string) => measureText(text, size.font) ?? textWidth(text, size.fontSize);
  if (!name || room.height < line + padding || width < Math.min(widthOf(name), size.fontSize * FEWEST_LETTERS)) return null;
  const lines = [shorten(name, width, size.fontSize, size.font)];
  if (number && room.height >= line * 2 + padding && widthOf(number) <= width) lines.push(number);
  return { lines, width: Math.ceil(Math.max(...lines.map(widthOf))) + padding * 2, height: line * lines.length + padding };
}

interface PlateProps {
  text: PlateText;
  /** The corner at the start of the line, at the top. */
  x: number;
  y: number;
  size: PlotSize;
  flip: Flip;
  /** 'halo' keeps lines off the letters. 'none' is for words on a light, plain shape. */
  background?: 'plate' | 'halo' | 'none';
  /** Which side the lines of text share. */
  align?: 'start' | 'end';
}

/** A name with a number under it. By default on a clear background, so that it is easy to read on any color or pattern. */
export function Plate({ text, x, y, size, flip, background = 'plate', align = 'start' }: PlateProps) {
  const line = lineHeightOf(size);
  const padding = paddingOf(size);
  const box: Box = { x: size.isRtl ? flip(x + text.width) : x, y, width: text.width, height: text.height };
  return (
    <g>
      {background === 'plate' && (
        <rect
          x={round(box.x)}
          y={round(box.y)}
          width={round(box.width)}
          height={round(box.height)}
          rx={size.barRadius}
          className="superui-chart__plate"
        />
      )}
      {text.lines.map((words, i) => (
        <Label
          key={i}
          x={align === 'end' ? x + text.width - padding : x + padding}
          y={y + padding / 2 + line * (i + 0.5)}
          text={words}
          size={size}
          flip={flip}
          anchor={align}
          className={`superui-chart__label superui-chart__label--${i ? 'number' : 'name superui-chart__label--strong'}${background === 'halo' ? ' superui-chart__label--halo' : ''}`}
        />
      ))}
    </g>
  );
}
