---
"@superuikit/components": minor
---

**Breaking:** Every component now takes its built-in words from `AppProvider` or `LocaleProvider`, also those that only screen readers say. Before, eleven did.

The type `Locale` lists them all, with a part for each component, and `en_US` has them in English. Words in the `labels` of a component still win.

What can change in your app:

- Words you gave for names that did nothing before, such as `datepicker.previousMonth`, now show.
- `useLocale()` gives new names: `alert.dismiss` and `toast.dismiss` for `close`, `datatable.loading` for `loadingState`, and `previousPage`, `nextPage` and `ofPages` for `prev`, `next` and `preposition` in `pagination`. A provider still takes the old ones.
- Names that nothing used are gone from the type, such as `accordion`, `dialog.close` and `menu.noResultsMsg`. Take them out of your words.

`DataTable` has `emptyState` in its `labels`, and `DndList` has `sortable`.
