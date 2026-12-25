# Announce an AI answer once, and let people scroll in peace

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

An AI answer arrives in many small pieces. A screen reader that follows a live region would read every piece, or cut itself off again and again. A page that always scrolls to the newest word takes the text away from someone who is still reading. And buttons such as Send, Stop and "Try again" disappear when pressed, which can lose keyboard focus. How should a conversation behave while an answer comes in?

---

## Considered Options

- Option A — A quiet log. Whole answers go through the announcer, and the page follows only until the answer reaches the top
- Option B — A normal log that reads everything added to it, and always scrolls to the end

---

## Decision Outcome

**Chosen: Option A.**

### Announcing

- The conversation has `role="log"` with `aria-live="off"`. People can find and read it, but it says nothing by itself.
- `AiMessage` says "Working on it" once, when an answer starts. When the state changes to finished, it says the whole answer once, with any warning under it. It uses the announcer (ADR 0022).
- "Stopped" and an error are said too. A message that is already finished when it first appears, such as an old conversation, says nothing.

### Scrolling

- **A new question** scrolls into view, whoever sent it and wherever people were.
- **While the answer grows**, the page follows until the question reaches the top. Then it stops, so the first line of the answer stays where it is. A question taller than a third of the space is skipped, and the answer itself goes to the top.
- **Scrolling up** stops all following. New text never moves what someone is reading.
- **Scrolling to the end** follows every new line from then on.
- **"Jump to latest"** shows whenever there is more below. It goes to the end and follows from there.
- Every jump is instant, so there is no motion to reduce.

### Keys and focus

- Enter sends. Shift+Enter adds a line. Enter that ends a word in Japanese, Chinese or Korean input doesn't send.
- Send turns into Stop while an answer comes in, in the same place, next to the message box. People can go on writing meanwhile. Enter then doesn't send, and a short text says why.
- Focus stays in the message box, or goes there when a pressed button disappears. After a tap on a touch screen it goes to the conversation, so the on-screen keyboard doesn't open by itself.
- A second click right after Send doesn't press Stop.
- The conversation is a Tab stop while part of it is cut off, also when there are links inside. ADR 0016 has no such stop then. Here the text itself is what people came to read, so the arrow keys must be able to scroll it.

### Positive Consequences
- One clear message to screen readers instead of a stream of pieces
- People can start reading at the first line right away

### Negative Consequences
- A long answer is read in one go. People stop it with the usual key of their screen reader.
- The end of a long answer needs a click or a scroll

---

## Pros and Cons of the Options

### Option A
- Pro: Works the same in every browser and screen reader, because the announcement is one piece of text
- Con: More code than a plain live region

### Option B
- Pro: Almost no code
- Con: Reads pieces of words, and pulls the page away from readers
- Verdict: Ruled out

---

## Revisit Conditions

If tests with screen reader users show that a long answer read in one go is too much, announce only that the answer is ready, and let people go to it.
