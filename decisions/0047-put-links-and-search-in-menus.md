# Put links and search in menus

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

An account menu needs links: to a profile, to settings, to help. A long menu needs a search. Until now our docs said to put neither in a menu, because a menu is a strict thing for screen readers: it can only hold menu items. A plain link or a text field inside one is skipped, or read wrongly.

People also expect a link to act like a link. They open it in a new tab with Ctrl or Command, or with the middle button, and they copy its address.

How should a menu hold links and a search, so that they work for everyone?

---

## Considered Options

**Links**
- A real `a` element that is the menu item
- An `a` element inside a menu item
- A menu item that opens the address with JavaScript

**Search**
- A search field next to the menu, in one box
- A search field inside the menu
- Send people to a combobox

---

## Decision Outcome

**Chosen: the link is the menu item, and the search field is next to the menu.**

Links:

- **An item with an `href` is one `a` element with `role="menuitem"`.** The `li` around it has `role="none"`. So there is one thing to focus, and a screen reader hears a menu item in the right place in the list.
- **The browser opens it.** We never stop the click. Ctrl, Command, Shift and the middle button do what they always do, and so does the menu of the right button. After such a click the menu stays open and nothing is chosen, because people stay on this page.
- **Enter is left to the browser, and Space clicks the link**, as both keys work on every item.
- **`target="_blank"` shows an icon and says "Opens in a new tab"** as the description of the item.
- **A disabled link loses its `href`**, so nothing can follow it.
- **`linkComponent` puts in the link of a router**, as in our navigation.

Search:

- **`searchable` puts a text field above the menu, in one box.** The field isn't in the element with `role="menu"`. The box is a `dialog` when it opens from a button, and the button says so with `aria-haspopup="dialog"`.
- **Focus really moves** between the field and the items. Down or Enter goes to the first item. Up on the first item goes back, and so does a letter, which lands in the field.
- **Escape empties the field first**, then closes the menu.
- **Headings and submenus stay** when something in them fits. The app gets its own item back.
- **The number of results is said** after a short pause.

Order and settings:

- **`onReorder` adds a handle to each item.** The handle isn't a button, because a menu item can't hold one. Alt with Up or Down moves the item with focus, and `aria-keyshortcuts` tells screen readers.
- **Nobody has to drag.** People can press a handle and then press the new place.
- **Dividers and groups stay where they are.** Only the items between them change places.
- **`mark: 'switch'` only changes the look** of a `checkbox` item. It is still one menu item.

An account at the top is an ordinary item with a `picture`. It makes the label bold. There is no new type of item.

### Positive Consequences
- Links act as they do everywhere else, also for screen readers
- The strict rules of a menu are kept
- An app that doesn't use them sees no change

### Negative Consequences
- A screen reader says "menu item" and not "link". The description covers the new tab, but nothing says that the item goes to another page.
- With `searchable`, the `ref` and the `className` of `Menu` go to the box and not to the list
- The shortcut for a new order is hard to find without the handles. Screen readers don't all read `aria-keyshortcuts`
- `aria-haspopup` differs between menus with and without a search

---

## Pros and Cons of the Options

### An `a` element inside a menu item
- Pro: the list keeps its shape
- Con: two things in one place. A click beside the words does nothing, or needs JavaScript
- Con: screen readers don't see the link, because a menu item hides what is in it
- Verdict: ruled out

### Open the address with JavaScript
- Pro: the least code
- Con: no new tab, no address to copy, and nothing without JavaScript
- Verdict: ruled out

### A search field inside the menu
- Pro: looks the same
- Con: not allowed there. Some screen readers skip it, and letters already jump between items
- Verdict: ruled out

### Send people to a combobox
- Pro: made for search
- Con: a combobox picks a value. It has no links, submenus or danger
- Verdict: still the right choice for a value in a form

---

## Revisit Conditions

- If tests with screen readers show that people don't expect a page to change
- If browsers get a menu of their own that allows links and fields
