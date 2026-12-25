import React, { forwardRef, useCallback, useState } from 'react';
import './TreeView.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TreeNode {
  /** Unique identifier for the node. */
  id: string;
  /** Display label for the node. */
  label: React.ReactNode;
  /** Optional child nodes. */
  children?: TreeNode[];
  /** Whether the node is currently expanded. */
  isExpanded?: boolean;
}

export interface TreeViewProps {
  /** REQUIRED. Array of tree node objects. */
  items: TreeNode[];
  /** Callback fired when a node's expand/collapse state is toggled. */
  onToggle?: (id: string) => void;
  /** Callback fired when a node is selected. */
  onSelect?: (id: string) => void;
  /** The id of the currently selected node. */
  selectedId?: string;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Internal TreeNodeItem ──────────────────────────────────────────────────── */

interface TreeNodeItemProps {
  node: TreeNode;
  level: number;
  selectedId?: string;
  /** The id of the one node that Tab moves to. */
  tabStopId?: string;
  onFocusNode: (id: string) => void;
  onToggle?: (id: string) => void;
  onSelect?: (id: string) => void;
}

/** Returns the ids of the nodes on show, leaving out those inside collapsed nodes. */
function getVisibleIds(nodes: TreeNode[]): string[] {
  return nodes.flatMap((node) => [
    node.id,
    ...(node.isExpanded && node.children ? getVisibleIds(node.children) : []),
  ]);
}

function TreeNodeItem({
  node,
  level,
  selectedId,
  tabStopId,
  onFocusNode,
  onToggle,
  onSelect,
}: TreeNodeItemProps) {
  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const isExpanded = hasChildren && Boolean(node.isExpanded);
  const isSelected = selectedId === node.id;

  const handleToggle = useCallback(() => {
    if (hasChildren && onToggle) {
      onToggle(node.id);
    }
  }, [hasChildren, onToggle, node.id]);

  const handleSelect = useCallback(() => {
    if (onSelect) {
      onSelect(node.id);
    }
  }, [onSelect, node.id]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLLIElement>) => {
      /* Key presses also bubble here from child nodes, which handle their own. */
      const item = event.currentTarget;
      if (event.target !== item) return;

      const visible = Array.from(
        item.closest('[role="tree"]')?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? []
      );
      const position = visible.indexOf(item);

      switch (event.key) {
        case 'Enter':
        case ' ':
          handleSelect();
          handleToggle();
          break;
        case 'ArrowDown':
          visible[position + 1]?.focus();
          break;
        case 'ArrowUp':
          visible[position - 1]?.focus();
          break;
        case 'ArrowRight':
          if (isExpanded) visible[position + 1]?.focus();
          else handleToggle();
          break;
        case 'ArrowLeft':
          if (isExpanded) handleToggle();
          else item.parentElement?.closest<HTMLElement>('[role="treeitem"]')?.focus();
          break;
        case 'Home':
          visible[0]?.focus();
          break;
        case 'End':
          visible[visible.length - 1]?.focus();
          break;
        default:
          return;
      }
      event.preventDefault();
    },
    [handleSelect, handleToggle, isExpanded]
  );

  const classes = [
    'superui-tree-view__node',
    isSelected && 'superui-tree-view__node--selected',
  ]
    .filter(Boolean)
    .join(' ');

  const style = { '--superui-tree-view-level': level } as React.CSSProperties;

  return (
    <li
      role="treeitem"
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-selected={isSelected}
      className={classes}
      tabIndex={node.id === tabStopId ? 0 : -1}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        if (event.target === event.currentTarget) onFocusNode(node.id);
      }}
    >
      <div
        className="superui-tree-view__node-content"
        style={style}
        onClick={() => {
          handleSelect();
          handleToggle();
        }}
      >
        {hasChildren && (
          <span className="superui-tree-view__toggle" aria-hidden="true">
            {isExpanded ? '\u25BE' : '\u25B8'}
          </span>
        )}
        {!hasChildren && <span className="superui-tree-view__toggle-spacer" />}
        <span className="superui-tree-view__label">{node.label}</span>
      </div>
      {isExpanded && (
        <ul role="group" className="superui-tree-view__group">
          {children.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              level={level + 1}
              selectedId={selectedId}
              tabStopId={tabStopId}
              onFocusNode={onFocusNode}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/* ─── TreeView ───────────────────────────────────────────────────────────────── */

/**
 * TreeView
 *
 * A hierarchical tree structure with expand/collapse. Tab moves to one node,
 * then the arrow keys, Home and End move between nodes.
 *
 * @example
 * <TreeView
 *   items={[
 *     { id: '1', label: 'Root', isExpanded: true, children: [
 *       { id: '1-1', label: 'Child A' },
 *       { id: '1-2', label: 'Child B' },
 *     ]},
 *   ]}
 *   onToggle={(id) => toggle(id)}
 *   onSelect={(id) => select(id)}
 *   selectedId="1-1"
 * />
 */
const TreeView = forwardRef<HTMLUListElement, TreeViewProps>(function TreeView(
  { items, onToggle, onSelect, selectedId, className },
  ref
) {
  const classes = ['superui-tree-view', className].filter(Boolean).join(' ');

  /* The tab stop is the last focused node, or else the selected or first one. */
  const [focusedId, setFocusedId] = useState<string>();
  const visibleIds = getVisibleIds(items);
  const tabStopId =
    [focusedId, selectedId].find((id) => id !== undefined && visibleIds.includes(id)) ??
    visibleIds[0];

  return (
    <ul ref={ref} role="tree" className={classes}>
      {items.map((item) => (
        <TreeNodeItem
          key={item.id}
          node={item}
          level={0}
          selectedId={selectedId}
          tabStopId={tabStopId}
          onFocusNode={setFocusedId}
          onToggle={onToggle}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
});

export { TreeView };
export default TreeView;
