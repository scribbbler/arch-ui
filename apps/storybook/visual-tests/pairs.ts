/**
 * Finds what would disappear on the gray panel of a do and don't pair: a gray button, a tag, a thin
 * line, or colored words that are only strong enough on the color of the page.
 *
 * Runs in the page, so it can't use anything from outside the function. A white box around the
 * example counts as if it wasn't there, so this also finds a box that nobody needs.
 */

export interface MeasuredPair {
  /** The reason under "Do". It says which pair it is. */
  reason: string;
  hasBox: boolean;
  /** What needs the box. */
  faint: string[];
}

type Color = [red: number, green: number, blue: number, alpha: number];

export function findFaint(): MeasuredPair[] {
  /** Below this, a surface can't be told from the panel. A gray button on it has 1. */
  const SURFACE = 1.2;
  /** A thin line needs more. */
  const LINE = 1.4;
  const TEXT = 4.5;

  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const known = new Map<string, Color>();
  const read = (value: string): Color => {
    const before = known.get(value);
    if (before || !canvas) return before ?? [0, 0, 0, 0];
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = 'transparent';
    canvas.fillStyle = value;
    canvas.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;
    const color: Color = [red, green, blue, alpha / 255];
    known.set(value, color);
    return color;
  };
  const over = (top: Color, below: Color): Color => {
    const mix = (index: 0 | 1 | 2) => top[index] * top[3] + below[index] * (1 - top[3]);
    return [mix(0), mix(1), mix(2), 1];
  };
  const light = (color: Color) => {
    const [red, green, blue] = color.slice(0, 3).map((part) => {
      const share = part / 255;
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const getContrast = (one: Color, other: Color) => {
    const [high, low] = [light(one), light(other)].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
  };

  const findIn = (example: Element): string[] => {
    const panel = read(getComputedStyle(example).backgroundColor);
    const page = read(getComputedStyle(document.documentElement).getPropertyValue('--color-background-default').trim());
    const found = new Set<string>();
    /** Only a problem when the color of the page would help. */
    const check = (color: Color, needed: number, element: Element, what: string) => {
      const here = getContrast(over(color, panel), panel);
      const there = getContrast(over(color, page), page);
      if (here < needed && there > here) found.add(`${what} ${here.toFixed(2)} ${element.getAttribute('class')?.split(' ').at(0) ?? element.tagName}`);
    };

    const getSides = (style: CSSStyleDeclaration) =>
      (['Top', 'Right', 'Bottom', 'Left'] as const)
        .flatMap((side) => (parseFloat(style[`border${side}Width`]) > 0 && style[`border${side}Style`] !== 'none' ? [read(style[`border${side}Color`])] : []))
        .filter((color) => color[3] > 0.02);

    const look = (element: Element): void => {
      if (element.matches('.docs-guidance__box')) return [...element.children].forEach(look);
      const style = getComputedStyle(element);
      const { width, height } = element.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return;
      const isSeen = Math.min(width, height) > 0 && Math.max(width, height) > 2;
      const getLimit = (across: number, down: number) => (Math.min(across, down) <= 2 ? LINE : SURFACE);

      if (element instanceof SVGElement) {
        /* The panel is behind the first shape of a drawing. What lies on it is on a color of its own. */
        if (element.matches('svg') && !element.closest('[class*="icon"]')) {
          const shape = [...element.querySelectorAll('rect, circle, path, line, polyline, ellipse')].find((one) => one.getBoundingClientRect().width > 0);
          const { fill, stroke } = shape ? getComputedStyle(shape) : { fill: 'none', stroke: 'none' };
          for (const paint of [fill, stroke]) if (shape && paint !== 'none' && read(paint)[3] > 0) check(read(paint), SURFACE, shape, 'drawing');
        }
        return;
      }
      if (element.matches('img, video, canvas, iframe')) return;

      const words = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      const background = read(style.backgroundColor);
      const across = width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
      const down = height - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
      /* In a line that is only a border, nobody sees the background. */
      const isPainted = across > 0 && down > 0 && (background[3] > 0.02 || style.backgroundImage !== 'none');
      const sides = getSides(style);

      const isSeenOnPanel = (color: Color) => getContrast(over(color, panel), panel) >= SURFACE;
      /* What opens over the page has a thin ring in dark, drawn as a shadow. */
      const rings = [...style.boxShadow.matchAll(/((?:rgba?|color)\([^)]+\)) 0px 0px 0px ([\d.]+)px/g)].filter(([, , size]) => Number(size) > 0);
      const hasEdge = (sides.length > 2 && sides.every(isSeenOnPanel)) || rings.some(([, color]) => isSeenOnPanel(read(color)));
      if (isPainted && isSeen) {
        if (!hasEdge && background[3] > 0.02) check(background, getLimit(width, height), element, 'surface');
        return;
      }
      if (isSeen) for (const color of sides) check(color, LINE, element, 'line');
      if (words && isSeen && !element.closest(':disabled, [aria-disabled="true"]')) check(read(style.color), TEXT, element, 'words');
      for (const pseudo of ['::before', '::after']) {
        const part = getComputedStyle(element, pseudo);
        const color = read(part.backgroundColor);
        const partWidth = parseFloat(part.width);
        if (part.content === 'none' || part.content === 'normal' || Number(part.opacity) === 0) continue;
        if (color[3] > 0.02 && partWidth > 2) check(color, getLimit(partWidth, parseFloat(part.height)), element, pseudo);
        for (const side of getSides(part)) check(side, LINE, element, pseudo);
      }
      [...element.children].forEach(look);
    };
    [...example.children].forEach(look);
    return [...found];
  };

  /* The other tabs are in the page too, but not shown, so they can't be measured. */
  const pairs = [...document.querySelectorAll('.docs-guidance')].filter((pair) => pair.checkVisibility());
  return pairs.map((pair) => {
    const examples = [...pair.querySelectorAll('.docs-guidance__example')];
    return {
      reason: pair.querySelector('.docs-guidance__reason')?.textContent ?? '',
      hasBox: examples.some((example) => example.matches('.docs-guidance__example--with-box')),
      faint: examples.flatMap(findIn),
    };
  });
}
