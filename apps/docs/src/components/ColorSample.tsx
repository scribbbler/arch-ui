import React from 'react';

/**
 * A small round sample of a color token. It is only a picture: the value is next to it. That value is
 * the one of the light theme, so the sample shows the light theme too, also on a dark page.
 */
export default function ColorSample({ token }: { token: string }): React.ReactElement {
  const color = { '--docs-sample': `var(--${token})` } as React.CSSProperties;
  return <span className="docs-color-sample" style={color} data-theme="light" aria-hidden="true" />;
}
