import React, { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import '../page-styles/pageStyles.css';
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
  /**
   * Something at the end of the row, such as a count or a button. Buttons and links in it, or in
   * `label`, can be reached with Tab from their row.
   */
  endEnhancer?: React.ReactNode;
}

export interface TreeViewProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'onToggle' | 'onSelect'> {
  /** REQUIRED. Array of tree node objects. */
  items: TreeNode[];
  /** Callback fired when a node's expand/collapse state is toggled. */
  onToggle?: (id: string) => void;
  /** Callback fired when a node is selected. */
  onSelect?: (id: string) => void;
  /** The id of the currently selected node. */
  selectedId?: string;
  /** Draws lines that show how deep a row is. Defaults to false. */
  showGuides?: boolean;
  /** Your own icon for a branch that is open. */
  openIcon?: React.ReactNode;
  /** Your own icon for a branch that is closed. */
  closedIcon?: React.ReactNode;
  /**
   * Keeps the rows of closed branches in the page, hidden. What people typed or loaded in them
   * then stays. Defaults to false.
   */
  keepClosed?: boolean;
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
  shared: Pick<TreeViewProps, 'showGuides' | 'openIcon' | 'closedIcon' | 'keepClosed'> & {
    /** What people typed last. Focus moves between rows, so it lives above them. */
    typed: React.RefObject<{ text: string; time: number }>;
  };
}

const CONTROLS =
  'a[href], button, input, select, textarea, summary, [contenteditable="true"], [tabindex]';

/** The rows people can see, in order. Leaves out rows that are kept in closed branches. */
const getRows = (tree: Element | null | undefined) =>
  Array.from(tree?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? []).filter(
    (row) => !row.parentElement?.closest('[hidden]')
  );

const getText = (row: Element) =>
  (row.querySelector('.superui-tree-view__label')?.textContent ?? '').trim().toLocaleLowerCase();

/** Letters typed quickly after each other, such as "gl", look for one word. */
const TYPING_PAUSE = 500;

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
  shared,
}: TreeNodeItemProps) {
  const { showGuides, openIcon, closedIcon, keepClosed, typed } = shared;
  const labelId = useId();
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

      const visible = getRows(item.closest('[role="tree"]'));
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
        default: {
          if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
          const isMore = event.timeStamp - typed.current.time < TYPING_PAUSE;
          const text = (isMore ? typed.current.text : '') + event.key.toLocaleLowerCase();
          typed.current = { text, time: event.timeStamp };
          /* One letter, or the same one again, goes to the next match. A word can stay here. */
          const isOneLetter = Array.from(text).every((letter) => letter === text[0]);
          const start = position + (isOneLetter ? 1 : 0);
          [...visible.slice(start), ...visible.slice(0, start)]
            .find((row) => getText(row).startsWith(isOneLetter ? text[0] : text))
            ?.focus();
        }
      }
      event.preventDefault();
    },
    [handleSelect, handleToggle, isExpanded, typed]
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
      aria-labelledby={node.endEnhancer ? labelId : undefined}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        /* Also for a button in this row, but not for a row inside it. */
        if ((event.target as Element).closest('[role="treeitem"]') === event.currentTarget) onFocusNode(node.id);
      }}
    >
      <div
        className="superui-tree-view__node-content"
        style={style}
        onClick={(event) => {
          /* A button in the row does its own thing. */
          const control = (event.target as Element).closest(CONTROLS);
          if (control && event.currentTarget.contains(control)) return;
          handleSelect();
          handleToggle();
        }}
      >
        {hasChildren && (
          <span className="superui-tree-view__toggle" aria-hidden="true">
            {isExpanded ? (openIcon ?? <KeyboardArrowDownIcon />) : (closedIcon ?? <ChevronRightIcon className="superui-tree-view__arrow" />)}
          </span>
        )}
        {!hasChildren && <span className="superui-tree-view__toggle-spacer" />}
        <span id={labelId} className="superui-tree-view__label">{node.label}</span>
        {node.endEnhancer && <span className="superui-tree-view__end">{node.endEnhancer}</span>}
      </div>
      {(isExpanded || (keepClosed && hasChildren)) && (
        <ul
          role="group"
          hidden={!isExpanded}
          className={[
            'superui-tree-view__group',
            !isExpanded && 'superui-tree-view__group--collapsed',
            showGuides && 'superui-tree-view__group--indent-guides',
          ]
            .filter(Boolean)
            .join(' ')}
        >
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
              shared={shared}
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
 * then the arrow keys, Home, End and typing a name move between nodes.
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
  {
    items,
    onToggle,
    onSelect,
    selectedId,
    showGuides = false,
    openIcon,
    closedIcon,
    keepClosed = false,
    className,
    ...rest
  },
  ref
) {
  const classes = ['superui-tree-view', className].filter(Boolean).join(' ');

  /* The tab stop is the last focused node, or else the selected or first one. */
  const [focusedId, setFocusedId] = useState<string>();
  const visibleIds = getVisibleIds(items);
  const tabStopId =
    [focusedId, selectedId].find((id) => id !== undefined && visibleIds.includes(id)) ??
    visibleIds[0];

  const rootRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLUListElement, []);
  const typed = useRef({ text: '', time: 0 });

  /* Tab goes from the current row to its own buttons and links, and then out of the tree. Those
     of other rows are left out, or a long tree would take a hundred presses to leave. */
  useEffect(() => {
    rootRef.current?.querySelectorAll<HTMLElement>('.superui-tree-view__node-content').forEach((content) => {
      const isCurrent = content.parentElement?.tabIndex === 0;
      content.querySelectorAll<HTMLElement>(CONTROLS).forEach((control) => {
        if (isCurrent) {
          if (control.dataset.superuiTab === undefined) return;
          if (control.dataset.superuiTab) control.setAttribute('tabindex', control.dataset.superuiTab);
          else control.removeAttribute('tabindex');
          delete control.dataset.superuiTab;
        } else if (control.dataset.superuiTab === undefined) {
          control.dataset.superuiTab = control.getAttribute('tabindex') ?? '';
          control.tabIndex = -1;
        }
      });
    });
  });

  return (
    <ul {...rest} ref={rootRef} role="tree" className={classes}>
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
          shared={{ showGuides, openIcon, closedIcon, keepClosed, typed }}
        />
      ))}
    </ul>
  );
});

export { TreeView };
export default TreeView;
