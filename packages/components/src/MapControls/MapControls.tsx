import React, { forwardRef, useRef, useState } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { LayersIcon } from '@superuikit/icons/LayersIcon';
import { LocationDisabledIcon } from '@superuikit/icons/LocationDisabledIcon';
import { LocationSearchingIcon } from '@superuikit/icons/LocationSearchingIcon';
import { MyLocationIcon } from '@superuikit/icons/MyLocationIcon';
import { RemoveIcon } from '@superuikit/icons/RemoveIcon';
import { Button } from '../Button';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type MapControlsLabels } from './MapControls.labels';
import './MapControls.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type MapLocateStatus = 'ready' | 'busy' | 'found' | 'denied';
export type MapControlsCorner = 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export interface MapControlsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'aria-label' | 'role'> {
  /** Shows a zoom in button. */
  onZoomIn?: () => void;
  /** Shows a zoom out button. */
  onZoomOut?: () => void;
  /** Set to false when the map can't zoom in further. Defaults to true. */
  canZoomIn?: boolean;
  /** Set to false when the map can't zoom out further. Defaults to true. */
  canZoomOut?: boolean;
  /** Shows a button that finds the person. */
  onLocate?: () => void;
  /** How finding the person is going. Defaults to 'ready'. */
  locateStatus?: MapLocateStatus;
  /** Shows a button for map layers. Open your own menu or panel from it. */
  onLayersClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Whether that menu or panel is open. */
  isLayersOpen?: boolean;
  /** Puts the buttons in a corner of the box around the map. It follows the reading direction. */
  corner?: MapControlsCorner;
  /** More buttons, shown below the others. */
  children?: React.ReactNode;
  /** Override default labels for internationalisation. */
  labels?: Partial<MapControlsLabels>;
}

/* ─── Buttons ────────────────────────────────────────────────────────────────── */

/* Button turns `disabled` into aria-disabled for anything that isn't a plain "button". Focus then
   stays on it at the last zoom level, or while it is busy, instead of being lost. */
const FocusableButton = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function FocusableButton(props, ref) {
    return <button {...props} ref={ref} type="button" />;
  }
);

const LOCATE_ICONS = {
  ready: <LocationSearchingIcon />,
  found: <MyLocationIcon filled />,
  denied: <LocationDisabledIcon />,
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

const getButtonClass = (isOn?: boolean) =>
  `superui-map-controls__button${isOn ? ' superui-map-controls__button--on' : ''}`;

/**
 * MapControls
 *
 * Buttons on a map: zoom, find me, and layers. Each shows only when you pass its handler.
 *
 * @example
 * <MapControls corner="bottom-end" onZoomIn={zoomIn} onZoomOut={zoomOut} onLocate={findMe} />
 */
const MapControls = forwardRef<HTMLDivElement, MapControlsProps>(function MapControls(
  {
    onZoomIn,
    onZoomOut,
    canZoomIn = true,
    canZoomOut = true,
    onLocate,
    locateStatus = 'ready',
    onLayersClick,
    isLayersOpen,
    corner,
    children,
    labels: labelsProp,
    className,
    ...rest
  },
  ref
) {
  const labels = useWords('mapControls', DEFAULT_LABELS, labelsProp);
  /* Only after someone asked. A map that is refused at the start shouldn't open with a message. */
  const [hasAsked, setHasAsked] = useState(false);
  const isDenied = locateStatus === 'denied' && hasAsked;

  const locateRef = useRef<HTMLButtonElement>(null);
  const closeMessage = () => {
    setHasAsked(false);
    locateRef.current?.focus();
  };

  const closeOnEscape = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape' && isDenied) closeMessage();
  };

  const messages = { ready: '', busy: labels.locating, found: labels.located, denied: '' };

  return (
    <div
      {...rest}
      ref={ref}
      role="group"
      aria-label={labels.controls}
      className={['superui-map-controls', corner && `superui-map-controls--${corner}`, className]
        .filter(Boolean)
        .join(' ')}
    >
      {onLayersClick && (
        <div className="superui-map-controls__set">
          <Button
            as={FocusableButton}
            kind="tertiary"
            shape="square"
            className={getButtonClass(isLayersOpen)}
            aria-label={labels.layers}
            aria-expanded={isLayersOpen}
            onClick={onLayersClick}
          >
            <LayersIcon filled={isLayersOpen} />
          </Button>
        </div>
      )}
      {onLocate && (
        <div className="superui-map-controls__set">
          <Button
            as={FocusableButton}
            kind="tertiary"
            shape="square"
            className={getButtonClass(locateStatus === 'found')}
            ref={locateRef}
            aria-label={labels.locate}
            isLoading={locateStatus === 'busy'}
            onKeyDown={closeOnEscape}
            onClick={() => {
              setHasAsked(true);
              onLocate();
            }}
          >
            {locateStatus !== 'busy' && LOCATE_ICONS[locateStatus]}
          </Button>
        </div>
      )}
      {(onZoomIn || onZoomOut) && (
        <div className="superui-map-controls__set">
          {onZoomIn && (
            <Button
              as={FocusableButton}
              kind="tertiary"
              shape="square"
              className="superui-map-controls__button"
              aria-label={labels.zoomIn}
              disabled={!canZoomIn}
              onClick={onZoomIn}
            >
              <AddIcon />
            </Button>
          )}
          {onZoomOut && (
            <Button
              as={FocusableButton}
              kind="tertiary"
              shape="square"
              className="superui-map-controls__button"
              aria-label={labels.zoomOut}
              disabled={!canZoomOut}
              onClick={onZoomOut}
            >
              <RemoveIcon />
            </Button>
          )}
        </div>
      )}
      {children && <div className="superui-map-controls__set">{children}</div>}
      {onLocate && (
        <div
          className={isDenied ? 'superui-map-controls__message' : 'superui-map-controls__status'}
          onKeyDown={closeOnEscape}
        >
          <div role="status">
            {isDenied ? labels.denied : <VisuallyHidden>{hasAsked && messages[locateStatus]}</VisuallyHidden>}
          </div>
          {isDenied && (
            <Button kind="tertiary" size="compact" shape="square" aria-label={labels.close} onClick={closeMessage}>
              <CloseIcon />
            </Button>
          )}
        </div>
      )}
    </div>
  );
});

export { MapControls };
export default MapControls;
export type { MapControlsLabels } from './MapControls.labels';
export { DEFAULT_LABELS as DEFAULT_MAP_CONTROLS_LABELS } from './MapControls.labels';
