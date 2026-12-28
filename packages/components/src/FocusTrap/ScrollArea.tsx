import React, { forwardRef, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { getFocusableElements } from './overlay';

/**
 * ScrollArea
 *
 * A div for the content of an overlay or a card that can scroll. It is a tab stop only while its
 * content is cut off and nothing inside it can take focus, because then the
 * keyboard has no other way to scroll it. Not part of the public API.
 */
const ScrollArea = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function ScrollArea(props, ref) {
    const elementRef = useRef<HTMLDivElement | null>(null);
    const [isTabStop, setIsTabStop] = useState(false);

    /* Runs after every render, because the content can change in any of them. */
    useLayoutEffect(() => {
      const element = elementRef.current;
      if (!element) return undefined;

      const update = () =>
        setIsTabStop(
          (element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth) &&
            getFocusableElements(element).length === 0
        );
      update();

      if (typeof ResizeObserver === 'undefined') return undefined;
      const observer = new ResizeObserver(update);
      [element, ...Array.from(element.children)].forEach((item) => observer.observe(item));
      return () => observer.disconnect();
    });

    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        elementRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );

    /* -1 instead of no tabIndex, so focus isn't lost if it stops being a tab stop. */
    return <div ref={setRef} tabIndex={isTabStop ? 0 : -1} {...props} />;
  }
);

export { ScrollArea };
