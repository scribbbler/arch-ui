import React from 'react';
import { readValues, type TokenValues } from './tokenValues';
import './ColorFigures.css';

const toName = (key: string) => (key === 'gray-dark' ? 'Gray for dark mode' : key.charAt(0).toUpperCase() + key.slice(1));

/** Every step of the raw colors, a row for each: `color-blue-50` to `color-blue-900`. */
export function ColorScales({ values }: TokenValues): React.ReactElement {
  const scales = new Map<string, { step: string; token: string; value: string }[]>();
  for (const [token, value] of readValues(values)) {
    const [, key, step] = token.match(/^color-(.+)-(\d+)$/) ?? [];
    if (key) scales.set(key, [...(scales.get(key) ?? []), { step, token, value }]);
  }
  return (
    <div className="docs-color-scales">
      {Array.from(scales).map(([key, steps]) => (
        <dl key={key} className="docs-color-scales__scale" aria-label={toName(key)}>
          <div className="docs-color-scales__name">
            <dt>{toName(key)}</dt>
            <dd>
              <code>{`color-${key}-*`}</code>
            </dd>
          </div>
          {steps.map(({ step, token, value }) => (
            <div key={step} className="docs-color-scales__step">
              <dt>{step}</dt>
              <dd>
                <span className="docs-color-scales__color" style={{ '--docs-step': `var(--${token})` } as React.CSSProperties} aria-hidden="true" />
                {value.toUpperCase()}
              </dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}
