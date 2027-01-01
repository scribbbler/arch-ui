import type { SVGProps } from 'react';

/* Stand-ins for the pictures of an app, clearly not finished drawings. */

/** In the place of a badge illustration. */
export const BadgePlaceholder = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
    <rect width="48" height="48" rx="8" fill="var(--color-gray-400)" />
    <path d="M14 14 34 34M34 14 14 34" stroke="var(--color-white)" strokeWidth="2" />
  </svg>
);

/** In the place of a photo: gray, with a cross from corner to corner. */
export const pictureUrl = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="none"><rect width="800" height="600" fill="#A6A6A6"/><path d="M0 0 800 600M800 0 0 600" stroke="#C6C6C6" stroke-width="3"/></svg>'
)}`;
