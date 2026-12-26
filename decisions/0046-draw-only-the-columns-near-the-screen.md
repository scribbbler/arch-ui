# Draw only the columns near the screen

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A table with 60 columns and 1,000 rows has 60,000 cells. Decision 0034 draws only the rows near what people see, but each of those rows still has every cell. How do we keep very wide tables quick too?

---

## Considered Options

- A second, small hook for columns
- A sideways mode in `useWindowing`
- Cells placed with CSS, without a real table

---

## Decision Outcome

**Chosen: a second hook, `useColumnWindowing`.** `DataTable` uses it with `isColumnWindowed`.

The rules are:

- **It needs the widths.** It never measures cells. `DataTable` lets the browser work out the widths with all columns drawn once, and then holds on to them.
- **A gap is one empty cell** with a `colspan`. The table stays a real `<table>`, as in decision 0035.
- **Pinned columns, the checkboxes and the row actions are always drawn.**
- **The column with focus stays drawn,** with one on each side.
- **Each cell says its column** with `aria-colindex`, and the table says how many there are.
- **Print draws every column.** So does a table with 10 columns or fewer.
- **It is off unless you ask for it.** A wide table is rare, and find in the browser misses what isn't drawn.

### Positive Consequences
- A row costs the same with 20 columns as with 200
- `useWindowing` stays as it is
- No new dependency

### Negative Consequences
- The first drawing still has every column, to learn the widths
- Two hooks to learn for a table that is both long and wide

---

## Pros and Cons of the Options

### A second hook
- Pro: small, because widths are known and there is nothing to correct
- Con: some of the same ideas in two places

### A sideways mode in useWindowing
- Pro: one name
- Con: that hook measures, corrects and jumps, and all of it would need a second direction and right-to-left

### Cells placed with CSS
- Pro: any grid is possible
- Con: a screen reader no longer finds a table, unless we rebuild it with roles
- Verdict: ruled out by decision 0035
