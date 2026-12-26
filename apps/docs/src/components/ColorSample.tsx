import React from 'react';

/** A small round sample of a color token. It is only a picture: the name of the token is next to it. */
export default function ColorSample({ token }: { token: string }): React.ReactElement {
  const color = { '--docs-sample': `var(--${token})` } as React.CSSProperties;
  return <span className="docs-color-sample" style={color} aria-hidden="true" />;
}
