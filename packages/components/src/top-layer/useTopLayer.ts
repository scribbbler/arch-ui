import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import './top-layer.css';

/* Not part of the public API. See decisions/0015-use-top-layer-for-field-popups.md. */

/** Says whether the browser can show a popup above everything and still place it by its field. */
const canUseTopLayer = () =>
  typeof CSS !== 'undefined' &&
  Boolean(CSS.supports?.('anchor-scope', 'all')) &&
  CSS.supports('position-area', 'self-block-end span-self-inline-end') &&
  'showPopover' in HTMLElement.prototype;

/**
 * Shows a field's popup above everything else, so that a dialog or sheet around the
 * field can't cut it off. Give the result to the popup's `popover` attribute. It is
 * undefined in browsers that can't do this, which need other styles to place it.
 *
 * Classes: `superui-popup-scope` on an element around both, `superui-popup-anchor` on the
 * field, and `superui-popup` on the popup, with `superui-popup--list` for a list.
 */
export function useTopLayer(
  popupRef: RefObject<HTMLElement | null>,
  isOpen: boolean
): 'manual' | undefined {
  const isTopLayer = isOpen && canUseTopLayer();

  /* A layout effect, because a component can't focus something in it until it shows. */
  useLayoutEffect(() => {
    if (isTopLayer) popupRef.current?.showPopover();
  }, [popupRef, isTopLayer]);

  return isTopLayer ? 'manual' : undefined;
}
