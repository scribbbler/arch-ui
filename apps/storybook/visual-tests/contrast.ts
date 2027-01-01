/**
 * Measures the contrast of everything in an element, from the colors that the browser worked out.
 * Runs in the page, so it can't use anything from outside the function.
 *
 * It can't see a background that another element draws, such as the moving part of a switch.
 */

export interface Measured {
  /** What it is: words, an icon, a field, the ring of the focus or the fill of a main button. */
  kind: 'words' | 'icon' | 'ring' | 'fill';
  /** The words, or the name of the control. */
  name: string;
  /** The class of the element. */
  where: string;
  contrast: number;
}

type Color = [red: number, green: number, blue: number, alpha: number];

export function measure(root: Element): Measured[] {
  const found: Measured[] = [];
  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });

  const read = (value: string): Color => {
    const numbers = value.match(/^rgba?\(([^)]+)\)$/)?.[1].split(/[\s,/]+/).map(Number);
    if (numbers) return [numbers[0], numbers[1], numbers[2], numbers[3] ?? 1];
    const parts = value.match(/^color\(srgb ([^)]+)\)$/)?.[1].split(/[\s/]+/).filter(Boolean).map(Number);
    if (parts) return [parts[0] * 255, parts[1] * 255, parts[2] * 255, parts[3] ?? 1];
    if (!canvas) return [0, 0, 0, 0];
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = value;
    canvas.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;
    return [red, green, blue, alpha / 255];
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
    return Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100;
  };

  const mixAll = (layers: Color[]) => layers.reduceRight<Color>((below, layer) => over(layer, below), [255, 255, 255, 1]);

  /** All backgrounds up to the page, one over the other. */
  const getBackground = (element: Element | null): Color => {
    const layers: Color[] = [];
    for (let one = element; one; one = one.parentElement) {
      const { backgroundColor, backgroundImage } = getComputedStyle(one);
      /* The words on a picture are where its dark layer is full. */
      const last = backgroundImage.match(/(?:rgba?|color)\([^)]*\)/g)?.at(-1);
      if (last && one.matches('.superui-card__on-photo')) layers.push(read(last));
      /* A round background behind the words, such as that of a chosen day. */
      for (const pseudo of ['::before', '::after']) {
        const behind = getComputedStyle(one, pseudo);
        if (behind.content !== 'none' && Number(behind.zIndex) < 0) layers.push(read(behind.backgroundColor));
      }
      /* An icon that lies over a field, not in it. */
      const box = one.getBoundingClientRect();
      const field = [...(one.parentElement?.children ?? [])].find((other) => {
        const { left, right, top, bottom } = other.getBoundingClientRect();
        return other !== one && other.matches('input, select, textarea') && left <= box.left && right >= box.right && top <= box.top && bottom >= box.bottom;
      });
      for (const color of [read(backgroundColor), ...(field ? [read(getComputedStyle(field).backgroundColor)] : [])]) {
        if (color[3] > 0) layers.push(color);
        if (color[3] === 1) return mixAll(layers);
      }
    }
    return mixAll(layers);
  };

  const add = (kind: Measured['kind'], name: string, element: Element, contrast: number) =>
    found.push({ kind, name: name.trim().slice(0, 40), where: element.getAttribute('class') ?? element.tagName, contrast });
  const isSeen = (element: Element) => {
    const { width, height } = element.getBoundingClientRect();
    return width > 2 && height > 2 && element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const isOff = (element: Element) => element.closest(':disabled, [aria-disabled="true"], [data-disabled]') !== null;

  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const element = texts.currentNode.parentElement;
    const text = texts.currentNode.textContent ?? '';
    if (!element || !text.trim() || element.matches('style, script, option, optgroup') || !isSeen(element) || isOff(element)) continue;
    const below = getBackground(element);
    add('words', text, element, getContrast(over(read(getComputedStyle(element).color), below), below));
  }

  for (const field of root.querySelectorAll<HTMLInputElement>('input, textarea, select')) {
    if (!isSeen(field) || isOff(field) || /^(checkbox|radio|range|file|hidden)$/.test(field.type)) continue;
    const below = getBackground(field);
    const isEmpty = !field.value && 'placeholder' in field && field.placeholder !== '';
    add('words', isEmpty ? field.placeholder : field.value, field, getContrast(over(read(getComputedStyle(field, isEmpty ? '::placeholder' : null).color), below), below));
  }

  for (const icon of root.querySelectorAll('svg')) {
    if (!isSeen(icon) || isOff(icon)) continue;
    const below = getBackground(icon);
    /* One shape that people can see is enough. The others can be its light parts. */
    const shapes = [...icon.querySelectorAll('path, circle, rect, line, polyline, polygon')].flatMap((shape) => {
      const { fill, stroke } = getComputedStyle(shape);
      return [fill, stroke].filter((color) => color !== 'none' && !color.startsWith('url'));
    });
    if (shapes.length) add('icon', '', icon, Math.max(...shapes.map((color) => getContrast(over(read(color), below), below))));
  }

  for (const button of root.querySelectorAll('.superui-button--primary')) {
    if (!isSeen(button) || isOff(button)) continue;
    const around = getBackground(button.parentElement);
    /* An edge around it shows its shape too. */
    const edges = [...getComputedStyle(button).boxShadow.matchAll(/((?:rgba?|color)\([^)]*\)) 0px 0px 0px \d+px(?! inset)/g)].map(([, color]) => over(read(color), around));
    add('fill', button.textContent ?? '', button, Math.max(...[getBackground(button), ...edges].map((color) => getContrast(color, around))));
  }

  /* The ring is whatever changes with the focus: on the control, around it, or beside it. */
  const lines = (element: Element) =>
    [null, '::before', '::after'].map((pseudo) => {
      const style = getComputedStyle(element, pseudo);
      const sides = [style.borderTopColor, style.borderBottomColor, style.borderInlineStartColor];
      return {
        outline: style.outlineStyle === 'none' || parseFloat(style.outlineWidth) === 0 ? [] : [style.outlineColor],
        border: parseFloat(style.borderTopWidth) || parseFloat(style.borderBottomWidth) ? sides : [],
        shadow: style.boxShadow.match(/(?:rgba?|color)\([^)]*\)/g) ?? [],
      };
    });
  for (const control of root.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex="0"]')) {
    if (isOff(control) || !control.checkVisibility() || getComputedStyle(control).pointerEvents === 'none') continue;
    const around: Element[] = [control];
    for (let one = control.parentElement; one && root.contains(one) && around.length < 6; one = one.parentElement) around.push(one);
    around.push(...[control.nextElementSibling, control.previousElementSibling].filter((one) => one !== null));
    (document.activeElement as HTMLElement | null)?.blur();
    const before = around.map(lines);
    control.focus({ focusVisible: true, preventScroll: true } as FocusOptions);
    const seen = around.flatMap((element, index) => {
      const outside = [getBackground(element), getBackground(element.parentElement)];
      return lines(element).flatMap((after, place) =>
        (['outline', 'border', 'shadow'] as const)
          .filter((part) => String(after[part]) !== String(before[index][place][part]))
          .flatMap((part) => after[part].map((color) => Math.max(...outside.map((below) => getContrast(over(read(color), below), below)))))
      );
    });
    if (seen.length) add('ring', control.getAttribute('aria-label') ?? control.textContent ?? '', control, Math.max(...seen));
    control.blur();
  }
  return found;
}

/** Words need 4.5:1. Everything else needs 3:1. */
export const isReadable = ({ kind, contrast }: Measured) => contrast >= (kind === 'words' ? 4.5 : 3);
