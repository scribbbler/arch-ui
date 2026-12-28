import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { useAnnouncer } from '../announcer';
import { Tag, type TagSize, type TagVariant } from '../Tag';
import { Button } from '../Button';
import type { OwnColors } from '../own-colors/ownColors';
import { useWords } from '../Locale/useWords';
import { TAG_GROUP_WORDS, type TagGroupLabels } from './TagGroup.labels';
import '../scroll-row/scroll-row.css';
import './TagGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TagItem {
  /** Unique identifier for the tag. */
  id: string;
  /** Display label for the tag. */
  label: string;
  /** Optional variant for the tag. */
  variant?: TagVariant;
  /** Optional icon before the label. */
  icon?: React.ReactNode;
  /** Your own background and text color for this tag. */
  colors?: OwnColors;
  /** Disables this one tag. */
  disabled?: boolean;
}

export type TagGroupOverflow = 'wrap' | 'scroll';
export type TagSelectionMode = 'single' | 'multiple';

export interface TagGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of tag items to render. */
  tags: TagItem[];
  /** Callback fired when a tag's remove button is clicked. Receives the tag id. */
  onRemove?: (id: string) => void;
  /** Callback fired when the add button is clicked. Renders an add button when provided. */
  onAdd?: () => void;
  /** Label text for the add button. Defaults to 'Add'. */
  addLabel?: string;
  /**
   * Lets people press tags to turn them on and off, such as to filter a list. 'single' keeps at
   * most one on.
   */
  selectionMode?: TagSelectionMode;
  /** The ids of the tags that are on, if your app keeps them. */
  selected?: string[];
  /** The ids of the tags that are on at the start, if the group keeps them itself. */
  defaultSelected?: string[];
  /** Called with the ids of the tags that are on. */
  onSelectedChange?: (ids: string[]) => void;
  /** What happens when the tags don't fit: go on a new line, or scroll sideways. Defaults to 'wrap'. */
  overflow?: TagGroupOverflow;
  /** Size of every tag. Defaults to 'small'. */
  size?: TagSize;
  /** Replaces the built-in words. */
  labels?: Partial<TagGroupLabels>;
  /** When true, all tags and buttons are disabled. Defaults to false. */
  disabled?: boolean;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * TagGroup
 *
 * A container for managing a set of Tags with add and remove capabilities.
 * Renders tags in a wrapping flex layout with an optional add button.
 *
 * @example
 * <TagGroup
 *   tags={[{ id: '1', label: 'React' }, { id: '2', label: 'TypeScript', variant: 'info' }]}
 *   onRemove={(id) => handleRemove(id)}
 *   onAdd={() => setShowPicker(true)}
 *   addLabel="Add tag"
 * />
 *
 * @example
 * <TagGroup
 *   aria-label="Team"
 *   selectionMode="multiple"
 *   overflow="scroll"
 *   tags={teams}
 *   onSelectedChange={setFilters}
 * />
 */
const TagGroup = forwardRef<HTMLDivElement, TagGroupProps>(function TagGroup(
  {
    tags,
    onRemove,
    onAdd,
    addLabel,
    disabled = false,
    selectionMode,
    selected,
    defaultSelected = [],
    onSelectedChange,
    overflow = 'wrap',
    size,
    labels,
    className,
    ...rest
  },
  ref
) {
  const text = useWords('tagGroup', TAG_GROUP_WORDS, labels);
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const chosen = selected ?? ownSelected;

  const toggle = (id: string) => {
    const others = selectionMode === 'single' ? [] : chosen.filter((item) => item !== id);
    const next = chosen.includes(id) ? others : [...others, id];
    setOwnSelected(next);
    onSelectedChange?.(next);
  };

  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);

  /* The close button that had focus goes away with its tag. Focus moves to the next one, so
     people can keep going and don't start again at the top of the page. */
  const announce = useAnnouncer();
  const removingRef = useRef<{ tag: TagItem; index: number } | null>(null);
  useEffect(() => {
    const root = rootRef.current;
    const removing = removingRef.current;
    if (!root || !removing || tags.some((tag) => tag.id === removing.tag.id)) return;
    removingRef.current = null;
    announce(text.removed(removing.tag.label));
    /* Someone may have moved on already. */
    if (document.activeElement && document.activeElement !== document.body) return;
    const buttons = root.querySelectorAll<HTMLElement>('.superui-tag__remove:enabled');
    root.tabIndex = -1; /* The last resort, when nothing in it can take focus. */
    const next =
      buttons[Math.min(removing.index, buttons.length - 1)] ??
      root.querySelector<HTMLElement>('.superui-tag-group__add:enabled') ??
      root;
    next.focus();
  });

  const classes = [
    'superui-tag-group',
    overflow === 'scroll' && 'superui-tag-group--scroll superui-scroll-row',
    disabled && 'superui-tag-group--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      role="group"
      aria-label={rest['aria-labelledby'] ? undefined : text.group}
      {...rest}
      ref={rootRef}
      aria-disabled={disabled || undefined}
      className={classes}
    >
      {tags.map((tag, index) => (
        <Tag
          key={tag.id}
          variant={tag.variant}
          size={size}
          emphasis={selectionMode && (chosen.includes(tag.id) ? 'strong' : 'soft')}
          icon={tag.icon}
          colors={tag.colors}
          disabled={disabled || tag.disabled}
          clickable={Boolean(selectionMode)}
          isChecked={selectionMode && chosen.includes(tag.id)}
          onClick={selectionMode && (() => toggle(tag.id))}
          labels={{ remove: text.remove }}
          onRemove={
            onRemove && !disabled
              ? () => {
                  removingRef.current = { tag, index };
                  onRemove(tag.id);
                }
              : undefined
          }
        >
          {tag.label}
        </Tag>
      ))}
      {onAdd && (
        <Button
          kind="tertiary"
          size="small"
          className={`superui-tag-group__add superui-tag-group__add--${size ?? 'small'}`}
          onClick={onAdd}
          disabled={disabled}
          startEnhancer={<AddIcon />}
        >
          {addLabel ?? text.add}
        </Button>
      )}
    </div>
  );
});

export { TagGroup };
export default TagGroup;
