# Keep the data table a real table

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

`DataTable` could sort, and little more. People also need to search, filter, select rows, act on them, and work through thousands. Many libraries turn the table into a grid with its own arrow keys for that. How much should `DataTable` do, and what does it stay for people who use a keyboard or a screen reader?

---

## Considered Options

- A real table with controls in it, and everything new optional
- A grid with arrow keys between cells
- A second component for the new parts

---

## Decision Outcome

**Chosen: a real table.** Screen readers have keys of their own for reading tables, and people know them. `TableGrid` with `hasCellNavigation` is there for cells people edit.

The rules are:

- **Everything new is optional.** Without new props, the table looks and works as before.
- **Filters are in a panel above the table,** not in a menu in each header. All of them are in one place, work on a phone, and don't cover the rows. A tag shows each filter in use, and takes it out.
- **Filters work right away.** There is no Apply button.
- **One line above the table** says how many rows there are. When rows are selected, it becomes the bar with actions. Both have one height, so the rows stay put.
- **Selecting all means this page.** "Select all 340" is a second step, and the bar says how many selected rows are out of sight.
- **Row actions are a slot,** `renderRowActions`. They are always visible. A menu fits in it.
- **The edge of a column is a separator** that people drag or move with the arrow keys. The last column takes the room that is left.
- **Pinned columns** come first. When they would fill more than 60% of the frame, they scroll along.
- **Rows on demand** start at 200 rows, when the table has a height. Column widths then hold still. `isWindowed` turns this on or off.
- **More rows come with a button,** not by reaching the end. People can then reach what is below the table.
- **Numbers line up at the end** of their column, when the type is `number`.

### Positive Consequences
- One component from ten rows to ten thousand
- The first draw of 10,000 rows takes about as long as that of 20
- No change for apps that use it now, apart from the points below

### Negative Consequences
- Text now sorts like a dictionary, and empty values go last. See 0033
- `resizable` used the small corner grip of the browser. It now has an edge that also works with a keyboard
- A table wider than its frame is now a stop for Tab, so people can scroll it
- The component is bigger, because it brings fields, checkboxes and page buttons along

---

## Pros and Cons of the Options

### A real table
- Pro: works with the reading keys of every screen reader
- Con: many controls means many stops for Tab

### A grid
- Pro: one stop for Tab
- Con: takes over the keys people read tables with, and is hard to get right in every browser

### A second component
- Pro: the old one stays small
- Con: people must choose before they know what they need, and we would maintain two
