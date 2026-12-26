import React, { useEffect, useRef, useState } from 'react';

/**
 * A table written in Markdown. On a narrow screen it scrolls sideways in its own box. Only
 * then, Tab stops at the box, so the arrow keys can scroll it.
 */
export default function PageTable(props: React.ComponentPropsWithoutRef<'table'>): React.ReactElement {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const observer = new ResizeObserver(() => setIsWide(box.scrollWidth > box.clientWidth));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const wide = isWide ? { tabIndex: 0, role: 'region', 'aria-label': 'Table, scrolls sideways' } : {};
  return (
    <div ref={boxRef} className="docs-table" {...wide}>
      <table {...props} />
    </div>
  );
}
