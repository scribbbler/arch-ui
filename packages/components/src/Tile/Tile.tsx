import React, { forwardRef, useCallback, useState } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import { useTileGroup } from '../TileGroup/tileGroupContext';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type TileLabels } from './Tile.labels';
import '../page-styles/pageStyles.css';
import './Tile.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TileAlign = 'start' | 'center' | 'end';
export type TileMediaPlacement = 'start' | 'top' | 'cover';

export interface TileProps {
  /** Whether the tile is in the selected state. A TileGroup decides this for you. */
  selected?: boolean;
  /** Whether it is selected at the start, if a tile on its own keeps that itself. */
  defaultSelected?: boolean;
  /** Callback fired when the tile is toggled. Receives the new selected state. */
  onChange?: (selected: boolean) => void;
  /** Tells the tiles in a TileGroup apart. Needed there. */
  value?: string;
  /** Makes it a link to this address. */
  href?: string;
  /** The link of your router, for a tile with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** Makes it a button that does something, without a selected state. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Disables the tile, preventing interaction. */
  disabled?: boolean;
  /** Shows a spinner. The tile can't be used, but keeps the focus. */
  loading?: boolean;
  /** Title of the tile. */
  label?: React.ReactNode;
  /** A line of text below the label. */
  description?: React.ReactNode;
  /** An icon or a small picture at the start. */
  media?: React.ReactNode;
  /**
   * 'start' puts the media beside the text and 'top' above it. 'cover' is for a picture that fills
   * the top of the tile, from edge to edge. Defaults to 'start'.
   */
  mediaPlacement?: TileMediaPlacement;
  /** Lines up the text, and media at the top. Defaults to 'start'. */
  align?: TileAlign;
  /** A badge, an arrow or a tick at the end. Only to look at: the whole tile is one control. */
  endContent?: React.ReactNode;
  /** Override default labels for internationalisation. */
  labels?: Partial<TileLabels>;
  /** Tile content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Tile ───────────────────────────────────────────────────────────────────── */

/**
 * Tile
 *
 * A large area to press. In a TileGroup it is a real radio or checkbox. With `href` it is
 * a link, with `onClick` a button, and otherwise a button that stays pressed.
 *
 * @example
 * <TileGroup legend="Plan" value={plan} onChange={setPlan}>
 *   <Tile value="basic" label="Basic" description="For one person" />
 *   <Tile value="team" label="Team" description="For up to 10 people" />
 * </TileGroup>
 *
 * @example
 * <Tile selected={isSelected} onChange={setIsSelected}>
 *   Option A
 * </Tile>
 */
const Tile = forwardRef<HTMLDivElement, TileProps>(function Tile(
  {
    selected: selectedProp,
    defaultSelected,
    onChange,
    value,
    href,
    linkComponent = 'a',
    onClick,
    disabled: disabledProp = false,
    loading = false,
    label,
    description,
    media,
    mediaPlacement = 'start',
    align = 'start',
    endContent,
    labels,
    children,
    className,
  },
  ref
) {
  const group = useTileGroup();
  const [ownSelected, setOwnSelected] = useState(defaultSelected ?? false);
  const words = useWords('tile', DEFAULT_LABELS, labels);
  const isChoice = group !== null && value !== undefined;
  const isAction = !isChoice && (href !== undefined || onClick !== undefined);
  const selected = isChoice ? group.values.includes(value) : (selectedProp ?? ownSelected) && !isAction;
  const disabled = disabledProp || Boolean(group?.disabled);
  const isBlocked = disabled || loading;

  const classes = [
    'superui-tile',
    isAction ? 'superui-tile--action' : 'superui-tile--selection',
    selected && 'superui-tile--selected',
    disabled && 'superui-tile--disabled',
    isChoice && group.invalid && 'superui-tile--error',
    loading && 'superui-tile--loading',
    align !== 'start' && `superui-tile--align-${align}`,
    media != null && mediaPlacement !== 'start' && `superui-tile--media-${mediaPlacement}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const toggle = useCallback(() => {
    if (isBlocked) return;
    if (defaultSelected !== undefined) setOwnSelected(!selected);
    onChange?.(!selected);
  }, [isBlocked, onChange, selected, defaultSelected]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    /* A control inside the tile has keys of its own. */
    if (disabled || event.target !== event.currentTarget) return;
    event.preventDefault();
    toggle();
  };

  /* ── Content ─────────────────────────────────────────────────────────── */

  const hasLayout =
    isChoice || loading || [label, description, media, endContent].some((part) => part != null);
  const content = hasLayout ? (
    <span className="superui-tile__layout">
      {media != null && <span className="superui-tile__media">{media}</span>}
      <span className="superui-tile__text">
        {label != null && <span className="superui-tile__label">{label}</span>}
        {description != null && <span className="superui-tile__description">{description}</span>}
        {children}
      </span>
      {endContent != null && <span className="superui-tile__end">{endContent}</span>}
      {loading ? (
        <span className="superui-tile__spinner">
          <span aria-hidden="true">
            <Spinner size="xsmall" />
          </span>
          <VisuallyHidden>{words.loading}</VisuallyHidden>
        </span>
      ) : (
        isChoice && (
          <span
            className={`superui-tile__mark superui-tile__mark--${group.multiple ? 'box' : 'circle'}`}
            aria-hidden="true"
          >
            {group.multiple && selected && <CheckIcon />}
          </span>
        )
      )}
    </span>
  ) : (
    children
  );

  /* ── A radio or a checkbox ───────────────────────────────────────────── */

  if (isChoice) {
    return (
      <label ref={ref as React.Ref<HTMLLabelElement>} className={classes}>
        <input
          type={group.multiple ? 'checkbox' : 'radio'}
          className="superui-tile__input"
          name={group.name}
          value={value}
          checked={selected}
          disabled={disabled}
          required={!group.multiple && group.required}
          aria-disabled={loading || undefined}
          aria-invalid={(group.multiple && group.invalid) || undefined}
          onChange={(event) => {
            if (loading) return;
            group.onToggle(value, event.target.checked);
            onChange?.(event.target.checked);
          }}
        />
        {content}
      </label>
    );
  }

  /* ── A link or a button ──────────────────────────────────────────────── */

  const handleClick: React.MouseEventHandler<HTMLElement> = (event) => {
    if (isBlocked) event.preventDefault();
    else onClick?.(event);
  };

  if (href !== undefined) {
    /* A disabled link goes nowhere, so the link of a router has no work there. */
    const LinkTag = disabled ? 'a' : linkComponent;
    return (
      <LinkTag
        ref={ref as unknown as React.Ref<HTMLAnchorElement>}
        className={classes}
        /* A link without an address can't be opened. The role says that it still is one. */
        href={disabled ? undefined : href}
        role={disabled ? 'link' : undefined}
        aria-disabled={isBlocked || undefined}
        onClick={handleClick}
      >
        {content}
      </LinkTag>
    );
  }

  if (isAction) {
    return (
      <button
        ref={ref as unknown as React.Ref<HTMLButtonElement>}
        type="button"
        className={classes}
        disabled={disabled}
        aria-disabled={loading || undefined}
        onClick={handleClick}
      >
        {content}
      </button>
    );
  }

  /* ── A button that stays pressed ─────────────────────────────────────── */

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={selected}
      aria-disabled={isBlocked || undefined}
      className={classes}
      onClick={toggle}
      onKeyDown={handleKeyDown}
    >
      {content}
    </div>
  );
});

Tile.displayName = 'Tile';

export { Tile };
export default Tile;
