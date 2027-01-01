# Keep table logic apart from its look

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

People need to sort, filter, search, select and page through rows. `DataTable` could only sort, and kept the order to itself. We have four table components, and apps draw tables of their own. Some apps hold all rows, others ask a server for each page. Where should this logic live, and who holds the choices people make?

---

## Considered Options

- One hook with no visual part, built from plain functions, that every table can use
- The logic inside `DataTable`
- A table library

---

## Decision Outcome

**Chosen: one hook, `useTableData`.** It lives in `packages/components/src/table-data/`. `DataTable` uses it, and so can anyone who draws a table with `Table`.

The rules are:

- **Six choices:** sort, filters, search, selected rows, page and page size. For each, the app holds the value (`sort` with `onSortChange`), or the hook does (`defaultSort`).
- **Column types:** text, number, date, yes or no, and category. The type decides how values are sorted, filtered and written. Without a type, a value is sorted by what it is.
- **Empty values go last**, up and down. They never pass a filter.
- **Days are days.** A date filter is written `2026-03-02` and includes the whole last day where the reader is.
- **Any filter can be turned around** with `isExcept`, except a yes or no. It then keeps every other row, also those with nothing in the column.
- **Parts of a date** are filtered in the date filter itself: `part` with numbers in `in`, or `timeFrom` and `timeTo`. They follow the time zone of the reader. New fields were added to the filter, not new types, so code that handles the five types still works.
- **Search** ignores case and accents, looks at the text people read, and needs every word.
- **Selected rows stay selected** when a filter hides them. The counts say how many are out of sight. A row that is deleted is no longer selected.
- **"Select all" means the rows on this page.** Selecting every match is a separate step, so nobody acts on rows they never saw.
- **Another order or another filter goes back to page 1.**
- **With a server** (`isServerDriven`), the hook leaves the rows alone. It holds and reports the choices.
- **Language:** numbers, dates and order follow `locale`, or the `lang` of the page. A server can't read that, so it writes US English first. The browser then corrects it without an error.

### Positive Consequences
- The rules are tested once, without a screen
- A filter can be saved in a link, because it is plain data
- No new dependency

### Negative Consequences
- `DataTable` used to sort text by character code, so "bowl" came after "Vase", and empty values could land anywhere. It now sorts like a dictionary
- An app that makes a new `columns` array on every render sorts the rows again each time

---

## Pros and Cons of the Options

### One hook
- Pro: works with every table we have, and with server data
- Con: people who draw their own table must connect the parts themselves

### Inside DataTable
- Pro: one thing to learn
- Con: nobody else can use it, and it can't be tested on its own
- Verdict: ruled out

### A table library
- Pro: more features, such as grouping
- Con: a new dependency with an API of its own, for work of about 400 lines
- Verdict: ruled out for now

---

## Revisit Conditions

- When people need groups of rows, totals, or an order by several columns
- When someone sorts more than about 100,000 rows in the browser
