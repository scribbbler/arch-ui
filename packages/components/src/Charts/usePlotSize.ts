import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { measureText } from './text';

export type ChartSize = 'small' | 'medium' | 'large';

/** What a drawing needs to know about the space it is in. All in pixels. */
export interface PlotSize {
  width: number;
  /** Height of the plot, for charts that don't set their own. */
  height: number;
  fontSize: number;
  gap: number;
  barRadius: number;
  barMax: number;
  rowSize: number;
  dotSize: number;
  stepSize: number;
  isRtl: boolean;
  /** The font of names in the picture. Missing on a server, which can't measure text. */
  font?: string;
  /** How wide some letters are in that font. Changes when the font has loaded. */
  fontSample?: number;
}

/* A server can't measure, so the first draw uses these. They match the tokens. */
const GUESS: PlotSize = {
  width: 640,
  height: 240,
  fontSize: 12,
  gap: 2,
  barRadius: 4,
  barMax: 40,
  rowSize: 40,
  dotSize: 8,
  stepSize: 12,
  isRtl: false,
};
const GUESSED_HEIGHTS: Record<ChartSize, number> = { small: 160, medium: 240, large: 320 };

/** Reads the space and the tokens from the page. Shapes in an SVG can't use a token for their corners or spacing. */
function measure(element: HTMLElement, size: ChartSize, prefix: string): PlotSize {
  const style = getComputedStyle(element);
  const read = (token: string, fallback: number) => {
    const value = parseFloat(style.getPropertyValue(token));
    return Number.isFinite(value) ? value : fallback;
  };
  const font = `${style.getPropertyValue('--typography-emphasis-medium') || 500} ${style.fontSize} ${style.fontFamily}`;
  return {
    width: element.clientWidth || GUESS.width,
    height: read(`--chart-${prefix}-${size}`, GUESSED_HEIGHTS[size]),
    fontSize: parseFloat(style.fontSize) || GUESS.fontSize,
    gap: read('--chart-gap', GUESS.gap),
    barRadius: read('--chart-bar-radius', GUESS.barRadius),
    barMax: read('--chart-bar-max-size', GUESS.barMax),
    rowSize: read('--chart-row-size', GUESS.rowSize),
    dotSize: read('--chart-dot-size', GUESS.dotSize),
    stepSize: read('--chart-step-size', GUESS.stepSize),
    isRtl: style.direction === 'rtl',
    font,
    fontSample: measureText('Sample 08', font) ?? undefined,
  };
}

export function usePlotSize(ref: RefObject<HTMLElement | null>, size: ChartSize, prefix: 'height' | 'pie-size' = 'height'): PlotSize {
  const [plot, setPlot] = useState<PlotSize>(() => ({ ...GUESS, height: GUESSED_HEIGHTS[size] }));
  const last = useRef('');
  const update = useCallback(() => {
    if (!ref.current) return;
    const next = measure(ref.current, size, prefix);
    const key = JSON.stringify(next);
    if (key === last.current) return;
    last.current = key;
    setPlot(next);
  }, [ref, size, prefix]);

  useLayoutEffect(() => {
    update();
    if (!ref.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    /* A new theme, density, language or direction can change the tokens but not the width. */
    const settings = new MutationObserver(update);
    for (let node: HTMLElement | null = ref.current; node; node = node.parentElement)
      settings.observe(node, { attributes: true, attributeFilter: ['dir', 'data-density', 'data-theme', 'style'] });
    void document.fonts?.ready.then(update);
    return () => {
      observer.disconnect();
      settings.disconnect();
    };
  }, [ref, update]);

  return plot;
}
