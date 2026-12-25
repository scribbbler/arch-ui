import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useThemeSection } from '../Theme';
import { watchThemes } from './watchThemes';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface PortalProps {
  /** Content to teleport into the target container. */
  children: React.ReactNode;
  /**
   * Target DOM element. Defaults to document.body when null or not provided.
   */
  container?: HTMLElement | null;
}

/* ─── Theme ──────────────────────────────────────────────────────────────────── */

/** What sets a theme, an accent or a density. The dark class works like data-theme="dark". */
const SETTINGS = [
  ['data-theme', '[data-theme], .dark'],
  ['data-accent', '[data-accent]'],
  ['data-density', '[data-density]'],
] as const;

type Settings = Partial<Record<(typeof SETTINGS)[number][0], string>>;

/** The closest element that sets each one. */
const findSources = (origin: Element | null) =>
  SETTINGS.map(([name, selector]) => [name, origin?.closest(selector)] as const);

/** The settings that `target` would lose, because it is outside the element that has them. */
const readSettings = (sources: ReturnType<typeof findSources>, target: Element): Settings =>
  Object.fromEntries(
    sources.flatMap(([name, source]) => {
      if (!source || source.contains(target)) return [];
      const isDarkClass = name === 'data-theme' && source.classList.contains('dark');
      const value = source.getAttribute(name) ?? (isDarkClass && 'dark');
      return value ? [[name, value]] : [];
    })
  );

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Portal
 *
 * Renders children into a DOM node outside the current React tree via
 * `createPortal`. Use this as the rendering layer for overlays, tooltips,
 * modals, and drawers.
 *
 * The content gets a wrapper. When the Portal sits in a section with its own theme,
 * accent or density, the wrapper has the same settings, and follows later changes.
 *
 * @example
 * <Portal>
 *   <div>Rendered in document.body</div>
 * </Portal>
 *
 * @example
 * <Portal container={containerRef.current}>
 *   <div>Rendered in custom container</div>
 * </Portal>
 */
function Portal({ children, container = null }: PortalProps) {
  const section = useThemeSection();
  const markerRef = useRef<HTMLTemplateElement>(null);
  /* The element the Portal is in. It stays the same for as long as the Portal is there. */
  const originRef = useRef<Element | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  const updateSettings = useCallback(() => {
    if (markerRef.current) originRef.current = markerRef.current.parentElement;
    const next = readSettings(findSources(originRef.current), container ?? document.body);
    setSettings((current) =>
      current && SETTINGS.every(([name]) => current[name] === next[name]) ? current : next
    );
  }, [container]);

  /* Runs with every render too, so a ThemeProvider and its Portals change together. */
  useEffect(updateSettings);
  useEffect(() => watchThemes(document, updateSettings), [updateSettings]);

  /* The first pass only marks where the Portal is. A template is never shown. */
  if (!settings) return <template ref={markerRef} />;

  const classes = [section && 'superui-theme', settings['data-theme'] === 'dark' && 'dark']
    .filter(Boolean)
    .join(' ');

  return createPortal(
    /* Always there, because adding it later would start the content again from nothing. */
    <div
      {...settings}
      className={classes || undefined}
      style={section?.vars as React.CSSProperties | undefined}
    >
      {children}
    </div>,
    container ?? document.body
  );
}

export { Portal };
export default Portal;
