import React, { forwardRef } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { Tag, type TagVariant } from '../Tag';
import { Button } from '../Button';
import './TagGroup.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TagItem {
  /** Unique identifier for the tag. */
  id: string;
  /** Display label for the tag. */
  label: string;
  /** Optional variant for the tag. */
  variant?: TagVariant;
}

export interface TagGroupProps {
  /** Array of tag items to render. */
  tags: TagItem[];
  /** Callback fired when a tag's remove button is clicked. Receives the tag id. */
  onRemove?: (id: string) => void;
  /** Callback fired when the add button is clicked. Renders an add button when provided. */
  onAdd?: () => void;
  /** Label text for the add button. Defaults to 'Add'. */
  addLabel?: string;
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
 */
const TagGroup = forwardRef<HTMLDivElement, TagGroupProps>(function TagGroup(
  {
    tags,
    onRemove,
    onAdd,
    addLabel = 'Add',
    disabled = false,
    className,
  },
  ref
) {
  const classes = [
    'superui-tag-group',
    disabled && 'superui-tag-group--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Tag group"
      aria-disabled={disabled || undefined}
      className={classes}
    >
      {tags.map((tag) => (
        <Tag
          key={tag.id}
          variant={tag.variant}
          onRemove={
            onRemove && !disabled ? () => onRemove(tag.id) : undefined
          }
        >
          {tag.label}
        </Tag>
      ))}
      {onAdd && (
        <Button
          kind="tertiary"
          size="compact"
          className="superui-tag-group__add"
          onClick={onAdd}
          disabled={disabled}
          startEnhancer={<AddIcon size={16} />}
        >
          {addLabel}
        </Button>
      )}
    </div>
  );
});

export { TagGroup };
export default TagGroup;
