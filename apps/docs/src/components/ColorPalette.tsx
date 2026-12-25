import React from 'react';
import primitiveColors from '../../../../packages/tokens/src/primitive/color.json';
import builtTokens from '../../../../packages/tokens/build/json/tokens.json';

const colors = primitiveColors.color;

function isHex(val: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(val);
}

function srgbToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  if (!isHex(hex)) return 0;
  const r = srgbToLinear(parseInt(hex.slice(1, 3), 16));
  const g = srgbToLinear(parseInt(hex.slice(3, 5), 16));
  const b = srgbToLinear(parseInt(hex.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function contrastColor(hex: string): string {
  if (!isHex(hex)) return '#282828';
  const lum = relativeLuminance(hex);
  const whiteContrast = contrastRatio(1, lum);
  const blackContrast = contrastRatio(lum, 0);
  return whiteContrast >= blackContrast ? '#FFFFFF' : '#000000';
}

function getContrastInfo(hex: string): { fg: string; ratio: string; altFg: string; altRatio: string } {
  if (!isHex(hex)) return { fg: '#282828', ratio: '', altFg: '#fff', altRatio: '' };
  const lum = relativeLuminance(hex);
  const whiteContrast = contrastRatio(1, lum);
  const blackContrast = contrastRatio(lum, 0);
  if (whiteContrast >= blackContrast) {
    return { fg: '#FFFFFF', ratio: whiteContrast.toFixed(1) + ':1', altFg: '#000000', altRatio: blackContrast.toFixed(1) + ':1' };
  }
  return { fg: '#000000', ratio: blackContrast.toFixed(1) + ':1', altFg: '#FFFFFF', altRatio: whiteContrast.toFixed(1) + ':1' };
}

/** The colors of one semantic group, in light and dark. */
function semanticColors(category: string) {
  return Object.entries(builtTokens as Record<string, any>)
    .filter(([, token]) => token.layer === 'semantic' && token.path[0] === 'color' && token.path[1] === category)
    // These only feed the plain accent names, one set for each theme.
    .filter(([name]) => !/^color-accent-(light|dark)-/.test(name))
    .map(([name, token]) => ({
      name,
      use: token.path.slice(2).join(' ').replace(/-/g, ' '),
      light: token.hex as string,
      dark: (token.dark?.hex ?? token.hex) as string,
    }));
}

/** See-through colors need something behind them to show up. */
function swatchBackground(hue: string, value: string): string {
  if (!hue.endsWith('-alpha')) return value;
  return `linear-gradient(${value} 0 0), ${hue === 'white-alpha' ? '#282828' : '#FFFFFF'}`;
}

/** Renders a full hue ramp (50–900) from primitive tokens */
export function ColorRamp({ hue }: { hue: string }) {
  const palette = colors[hue];
  if (!palette) return <p>Unknown hue: {hue}</p>;

  const steps = Object.entries(palette)
    .map(([step, token]: [string, any]) => ({ step, value: token.$value }))
    .sort((a, b) => Number(b.step) - Number(a.step));

  const baseStep = '600';

  return (
    <div style={{ display: 'flex', gap: '4px', margin: '16px 0', flexWrap: 'wrap' }}>
      {steps.map(({ step, value }) => {
        const isBase = step === baseStep;
        const { fg, ratio, altFg, altRatio } = getContrastInfo(value);
        return (
          <div key={step} style={{ textAlign: 'center', flex: '0 0 84px' }}>
            <div
              style={{
                background: swatchBackground(hue, value),
                border: hue === 'black-alpha' ? '1px solid #E8E8E8' : undefined,
                boxSizing: 'border-box',
                borderRadius: isBase ? '9999px' : '8px',
                width: '84px',
                height: '84px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: hue === 'white-alpha' ? '#FFFFFF' : fg,
                fontSize: '11px',
                fontWeight: isBase ? 700 : 500,
                fontFamily: 'ui-monospace, monospace',
              }}
            >
              <div>{hue}{step}</div>
              <div>{value.startsWith('rgba') ? `${Math.round(Number(value.split(',')[3].replace(')', '')) * 100)}%` : value}</div>
              {ratio && <div style={{ fontSize: '9px', marginTop: '1px' }}>{ratio}</div>}
              {altRatio && <div style={{ fontSize: '9px', marginTop: '1px', color: altFg }}>{altRatio}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Renders all primitive color ramps */
export function AllColorRamps() {
  const hues = Object.keys(colors).filter((k) => typeof colors[k] === 'object' && !colors[k].$value);
  return (
    <>
      <h3>Black & White</h3>
      <div style={{ display: 'flex', gap: '4px', margin: '16px 0', flexWrap: 'wrap' }}>
        <div style={{ textAlign: 'center', flex: '0 0 84px' }}>
          <div
            style={{
              background: colors.black.$value,
              borderRadius: '8px',
              width: '84px',
              height: '84px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '11px',
              fontWeight: 500,
              fontFamily: 'ui-monospace, monospace',
            }}
          >
            <div>black</div>
            <div>{colors.black.$value}</div>
            <div style={{ fontSize: '9px', marginTop: '1px' }}>21.0:1</div>
            <div style={{ fontSize: '9px', marginTop: '1px', color: '#000000' }}>1.0:1</div>
          </div>
        </div>
        <div style={{ textAlign: 'center', flex: '0 0 84px' }}>
          <div
            style={{
              background: colors.white.$value,
              borderRadius: '8px',
              width: '84px',
              height: '84px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#000000',
              fontSize: '11px',
              fontWeight: 500,
              fontFamily: 'ui-monospace, monospace',
              border: '1px solid #e8e8e8',
            }}
          >
            <div>white</div>
            <div>{colors.white.$value}</div>
            <div style={{ fontSize: '9px', marginTop: '1px' }}>21.0:1</div>
            <div style={{ fontSize: '9px', marginTop: '1px', color: '#FFFFFF' }}>1.0:1</div>
          </div>
        </div>
      </div>
      {hues.map((hue) => (
        <div key={hue}>
          <h3>{(hue.charAt(0).toUpperCase() + hue.slice(1)).replace('-', ' ')}</h3>
          <ColorRamp hue={hue} />
        </div>
      ))}
    </>
  );
}

/** Renders a semantic token table for a category */
export function SemanticTokenTable({ category }: { category: string }) {
  const tokens = semanticColors(category);

  if (!tokens.length) return <p>Unknown category: {category}</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Token</th>
          <th>Light</th>
          <th>Dark</th>
          <th>Use case</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map(({ name, use, light, dark }) => (
          <tr key={name}>
            <td>
              <code>--{name}</code>
            </td>
            <td>
              <ColorSwatch color={light} label={light} />
              {light}
            </td>
            <td>
              <ColorSwatch color={dark} label={dark} />
              {dark}
            </td>
            <td>{use}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Renders a color swatch with label */
export function ColorSwatch({ color, label }: { color: string; label?: string }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: '14px',
        height: '14px',
        borderRadius: '50%',
        background: color,
        border: '1px solid rgba(0,0,0,0.1)',
        verticalAlign: 'middle',
        marginRight: label ? '6px' : 0,
      }}
    />
  );
}
