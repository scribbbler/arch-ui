import React from 'react';

/**
 * A small round sample of a color token. It is only a picture: the value is next to it. The sample shows
 * the theme of that value, also when the page has the other one.
 */
export default function ColorSample({ token, theme = 'light' }: { token: string; theme?: 'light' | 'dark' }): React.ReactElement {
  const color = { '--docs-sample': `var(--${token})` } as React.CSSProperties;
  return <span className="docs-color-sample" style={color} data-theme={theme} aria-hidden="true" />;
}
