import { Label, lineHeightOf, type Box, type Flip } from './Axis';
import { round } from './Slot';
import { shorten, textWidth, widest } from './text';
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
  if (!name || room.height < line + padding || width < Math.min(textWidth(name, size.fontSize), size.fontSize * FEWEST_LETTERS)) return null;
  const lines = [shorten(name, width, size.fontSize)];
  if (number && room.height >= line * 2 + padding && textWidth(number, size.fontSize) <= width) lines.push(number);
  return { lines, width: widest(lines, size.fontSize) + padding * 2, height: line * lines.length + padding };
}

interface PlateProps {
  text: PlateText;
  /** The corner at the start of the line, at the top. */
  x: number;
  y: number;
  size: PlotSize;
  flip: Flip;
}

/** Words on a clear background, so that they are easy to read on any color or pattern. */
export function Plate({ text, x, y, size, flip }: PlateProps) {
  const line = lineHeightOf(size);
  const padding = paddingOf(size);
  const box: Box = { x: size.isRtl ? flip(x + text.width) : x, y, width: text.width, height: text.height };
  return (
    <g>
      <rect
        x={round(box.x)}
        y={round(box.y)}
        width={round(box.width)}
        height={round(box.height)}
        rx={size.barRadius}
        className="superui-chart__plate"
      />
      {text.lines.map((words, i) => (
        <Label
          key={i}
          x={x + padding}
          y={y + padding / 2 + line * (i + 0.5)}
          text={words}
          size={size}
          flip={flip}
          anchor="start"
          className={`superui-chart__label superui-chart__label--${i ? 'number' : 'name superui-chart__label--strong'}`}
        />
      ))}
    </g>
  );
}
