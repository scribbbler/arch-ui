import React from 'react';
import './TokenSample.css';

/** What a token looks like, next to its value: a corner, a shadow, a line, or a space as long as it is. */
export default function TokenSample({ token, kind }: { token: string; kind: string }): React.ReactElement {
  const value = { '--docs-token': `var(--${token})` } as React.CSSProperties;
  return <span className={`docs-token-sample docs-token-sample--${kind}`} style={value} aria-hidden="true" />;
}
