import { Children, isValidElement, type ReactNode } from 'react';

/** Text on one line, with or without the places where it may break that site/tables.js marks. */
export const isNameInCode = (children: ReactNode) => {
  const parts = Children.toArray(children);
  return (
    parts.length > 1 &&
    parts.every((part) => (typeof part === 'string' ? !part.includes('\n') : isValidElement(part) && part.type === 'wbr'))
  );
};
