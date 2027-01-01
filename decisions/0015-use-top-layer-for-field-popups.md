# Use the top layer for lists and calendars that fields open

**Date:** 2026-12-25
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

Datepicker, Timepicker, TimezonePicker and Combobox each open a list or calendar next to their field. Inside a Dialog, Drawer, Modal or Sheet, that popup was often cut off. Overlays scroll their content, so they clip whatever doesn't fit inside them. Combobox avoided this by drawing its list outside the overlay, but the list could still run off the bottom of the screen.

In a Sheet, people saw 7 of the calendar's 44 buttons, and one option in each of the lists. How should fields show their popups so that people can always see and use them?

Select isn't affected. It is a native `<select>`, and the browser draws its list outside the page.

---

## Considered Options

- Top layer with CSS anchor positioning — the browser shows the popup above everything and places it by its field
- Portal with measured positions — draw every popup at the end of the page and work out its place in JavaScript
- A positioning library, such as Floating UI
- Change the overlays so that they don't clip their content

---

## Decision Outcome

**Chosen: top layer with CSS anchor positioning.**

The popup gets `popover="manual"` and is opened with `showPopover()`. CSS places it below the field, or above it if it doesn't fit. If a list fits on neither side, it gets shorter and scrolls. If the calendar fits nowhere beside the field, it goes in the middle of the screen. The four fields share one hook and one stylesheet in `packages/components/src/top-layer/`. It is an internal helper, not part of the public API.

### Browser support

Checked on 2026-12-25 against [MDN's browser compatibility data](https://github.com/mdn/browser-compat-data).

| Feature | Chrome and Edge | Safari | Firefox |
|---|---|---|---|
| Top layer (`popover` attribute) | 114 | 17 | 125 |
| `position-area` | 129 | 26 | 147 |
| `position-try-fallbacks` | 128 | 26 | 147 |
| `anchor-scope` | 131 | 26 | 147 |
| **All of them** | **131** | **26** | **147** |

MDN lists `anchor-scope` as newly available across browsers since January 2026. We have tested only in Chromium 161.

### What people see in older browsers

The hook checks for support. Older browsers keep the old placement, but some lists show fewer options at first than they did before this change:

- **On a page:** the popup opens below the field, as before. It doesn't move above the field when there is no room.
- **Datepicker, Timepicker and TimezonePicker in an overlay:** the popup stays inside the overlay, which can cut it off. People scroll the overlay to see the rest. A Dialog first shows 1 Timepicker option (3 before) and no TimezonePicker options (3 before). A Sheet first shows 1 Timepicker option, the top 7 calendar buttons, and no TimezonePicker options.
- **Combobox in an overlay:** the whole list is above the overlay, but it can run off the bottom of the screen. In a Sheet, no options show at first.
- **Keyboard:** everything still works, and focus moves as usual. In Combobox, the highlighted option can be off screen.

### Positive Consequences
- Popups are fully on screen in all four overlays, at 1280px and 390px wide. On a short landscape screen they get shorter and scroll.
- The popup stays inside the overlay in the page's structure, so focus, Escape and screen readers treat it as part of the overlay
- No new dependency, prop or token, and no scroll or resize listeners

### Negative Consequences
- There are two placements to maintain until older browsers no longer matter
- The popup shows above everything, including toasts
- On a small screen, the calendar can cover its own field
- jsdom supports neither feature, so unit tests check the setup, and placement needs a real browser

---

## Pros and Cons of the Options

### Top layer with CSS anchor positioning
- Pro: nothing on the page can clip or cover the popup
- Pro: the browser keeps the popup by its field while the page scrolls
- Con: needs recent browsers, so older ones keep the old behavior

### Portal with measured positions
- Pro: works in every browser
- Con: moves the calendar out of the overlay, so the focus trap and `aria-modal` leave it out
- Con: needs inline styles, and listeners for scrolling and resizing
- Verdict: ruled out, because it swaps a visual problem for an accessibility one. Combobox keeps it for older browsers, because its focus never leaves the input.

### A positioning library
- Pro: works in every browser, and is well tested
- Con: adds a dependency for something browsers now do, and still needs a portal or the top layer to avoid clipping
- Verdict: ruled out, but it is the best choice if older browsers must match

### Change the overlays
- Pro: no change to the fields
- Con: overlays must scroll long content, and scrolling content is always clipped
- Verdict: ruled out, because it breaks long dialogs

---

## Revisit Conditions

- If a product must support browsers older than those in the table, and its fields open inside overlays
- If popups from another component, such as Menu or Tooltip, need the same behavior. Consider making the helper public then.
- When usage of those older browsers falls below 1%, remove the old placement
