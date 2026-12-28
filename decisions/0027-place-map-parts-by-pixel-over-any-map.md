# Place map parts by pixel over any map

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

We draw the parts that go on a map: markers, labels, a "you are here" dot, routes and buttons. The app brings the map, from any product or a plain picture. A map knows places by latitude and longitude. The screen knows pixels. Something has to turn one into the other, and each part has to touch the right spot.

How should our parts find their place without knowing which map is under them?

---

## Considered Options

- Parts take a position in pixels, or none if the map places them
- Parts take latitude and longitude, with an adapter for each map product
- Pick one map product and build on it

---

## Decision Outcome

**Chosen: pixels, or none.** Every map product can turn a place into pixels, so one prop works with all of them, and we add no map library.

There are two ways to use a part:

1. **You place it.** Put the parts in a box over the map with `position: relative`. Pass `position={{ x, y }}`, in pixels from the top left corner of that box. When the map moves, ask it for new pixels and pass them on.
2. **The map places it.** Leave `position` out and hand the element to the map's own marker. Tell it which point of the element touches the map with `getMapMarkerAnchor` or `getMapLabelAnchor`.

The rules are:

- **An anchor is two shares of the element's box**, from its top left corner. `{ x: 0.5, y: 1 }` is the middle of the bottom edge. It stays right at any size, zoom or language. Markers without a stem, PlaceMarker and LocationDot touch the map with their middle.
- **Badges and names don't count.** They hang outside the box, so they never move the point.
- **Left is left.** A map isn't mirrored in right-to-left pages, so positions and label sides aren't either. Text and MapControls do follow the reading direction.
- **Distances are pixels too**, such as `accuracyRadius`. The app turns meters into pixels, because that depends on the zoom.
- **Parts carry their own contrast.** Each has a fill and a casing: an edge in the opposite color. One of the two reaches 3:1 on a light map, the other on a dark one. The map can be dark while the app is light. On a map that is mostly middle gray, neither is certain, so pick a light or a dark map style.
- **Position is a CSS custom property** set inline, `--superui-map-x` and `--superui-map-y`, because it is data and changes many times a second.

**MapLabel, MapControls and PlaceMarker rely on their shadow on light maps.** A dark line around a white box made them look heavy, so they no longer have one. A soft shadow sets them apart from a light map, and their light fill does so on a dark one. In a dark theme a shadow hardly shows, so they get a light edge there. High contrast mode always draws an edge. This is the one exception to the casing rule above: their words and icons still reach 4.5:1 and 3:1 on their own fill, but the outline of the box doesn't on a light map.

**MapMarker keeps its look.** It gets its casing only with `hasOutline` or `isSelected`. Turning it on for everyone would be better for contrast, but it changes a public component, so that is for the owner to decide.

**Moving a pin** works with a pointer and with the arrow keys. The parts report pixels, and the app turns them back into a place.

### Positive Consequences
- Works with any map, a floor plan or a photo
- No dependency, and nothing to load from a map company
- Parts render on a server

### Negative Consequences
- The app writes a few lines to follow the map as it moves
- Hundreds of parts that follow the map are slower than what the map draws itself. Use the map's own layers for that many

---

## Pros and Cons of the Options

### Pixels, or none
- Pro: one small idea to learn
- Con: the app has to update positions

### Latitude and longitude, with adapters
- Pro: less for the app to write
- Con: one adapter per map product, each to be tested and kept up to date
- Verdict: ruled out for now. An adapter can be added on top later

### One map product
- Pro: the least work for apps that use it
- Con: a new dependency, a license, and no use to anyone else
- Verdict: ruled out

---

## Revisit Conditions

- If several apps write the same code for the same map product
- If the owner wants the casing on every MapMarker
