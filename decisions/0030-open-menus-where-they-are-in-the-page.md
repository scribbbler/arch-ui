# Open menus where they are in the page

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

`Menu` was only a list. Apps had to add the button, the keys, the place and the submenus themselves. `MenuButton` and submenus now open lists next to something. Popover draws its panel at the end of the page, covers the page and keeps focus inside. Menus work differently: Tab leaves them, and submenus open from inside other menus. How should a menu open?

---

## Considered Options

- Keep the menu next to its button in the code, and show it in the browser's top layer
- Popover with a Menu in it
- Draw the menu at the end of the page

---

## Decision Outcome

**Chosen: next to its button in the code, in the top layer.** An internal hook, `packages/components/src/placement/useMenuPlace.ts`, shows the menu and places it. It uses the same measuring as Popover and Tooltip (record 0020), which can now also line up edges.

The rules are:

- **Place:** below or above a button, lined up with its start or end. A submenu goes beside its item.
- **Phones:** as wide as a phone, or without room at the side, a submenu lies over its menu. The menu under it is hidden for everyone. A Back item goes back.
- **Height:** a long menu takes the room there is, and scrolls.
- **Keys:** the WAI-ARIA menu button pattern. Escape in a `MenuButton` closes every level and goes back to the button. In a `Menu` without a button, it closes one submenu.
- **Choosing:** an item closes the menu. A checkbox keeps it open, and any item can ask for that with `keepOpen`.
- **State:** items are data, so the app keeps `checked`.

`Menu` keeps its old props and look. Every new field is optional.

### Positive Consequences
- A dialog around the menu treats it as its own content, so focus and Escape work without extra code
- Submenus aren't cut off by the scrolling menu around them

### Negative Consequences
- In a browser without a top layer (before Chrome 114, Safari 17 and Firefox 125), something with a `transform` around the menu can move it
- Menus follow the page with JavaScript while it scrolls

---

## Pros and Cons of the Options

### Next to its button, in the top layer
- Pro: focus, Tab and clicks outside need no special cases
- Con: needs its own hook

### Popover with a Menu in it
- Pro: exists already
- Con: it is modal, so Tab stays inside and the page is covered
- Con: no submenus
- Verdict: ruled out for `MenuButton`. Apps that do this today can go on

### Draw the menu at the end of the page
- Pro: works in old browsers
- Con: dialogs see it as something outside, and each needs an exception
- Verdict: ruled out

---

## Revisit Conditions

- When CSS anchor positioning works in every browser we support, for menus and submenus
- When a product needs a menu that opens with a right click
