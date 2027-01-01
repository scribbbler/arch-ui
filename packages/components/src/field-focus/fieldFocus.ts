import { useEffect, type RefObject } from 'react';

/**
 * Tells a field that someone is typing in it from one reached with the keyboard.
 * Browsers match :focus-visible on text fields after a click too, so CSS alone can't.
 *
 * While someone clicks into a field or edits it, the field has `data-typing`. Without it a focused field
 * shows the focus ring, so the ring is what people see if this script has not run.
 *
 *   .field:focus:not([data-typing])   ring
 *   .field[data-typing]:focus         thick outline
 *
 * A read-only field or a select has nothing to type in. There `data-typing` only means "clicked, so no ring".
 *
 * One set of listeners per document, and one per shadow root. See decision record 0019.
 */
const TYPING = 'data-typing';
const FIELDS = 'input, textarea, select';
/* Keys that move around or press something. Letters, Backspace and Delete say nothing until the text changes. */
const MOVES = /^(Tab|Enter|Escape|Home|End|Page(Up|Down)|Arrow\w+| )$/;

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
interface Last {
  keyboard: boolean;
  /** What the last click or tap landed on. */
  pressed: EventTarget[];
  /** The field that had focus when the person left the window. */
  left: EventTarget | null;
}

const lastByDocument = new WeakMap<Document, Last>();
const tracked = new WeakSet<Node>();

/* Inside a shadow root, event.target is the host. The path has the real field. */
const fieldOf = (event: Event): Field | null => {
  const target = event.composedPath()[0] as Element | undefined;
  return target?.nodeType === 1 && target.matches(FIELDS) ? (target as Field) : null;
};
const hasFocus = (field: Field) => (field.getRootNode() as Document | ShadowRoot).activeElement === field;

const isReadOnly = (field: Field) => 'readOnly' in field && field.readOnly;

function mark(field: Field, last: Last) {
  const pressed = last.pressed.includes(field) || Array.from(field.labels ?? []).some((label) => last.pressed.includes(label));
  /* These show nothing in place of the ring, so they lose it only when clicked themselves. */
  const quiet = field.localName === 'select' || isReadOnly(field);
  field.toggleAttribute(TYPING, !last.keyboard && (!quiet || pressed));
}

/**
 * How the person got here, when the first field appears after they did something, such as
 * opening a dialog. Looks at the event React is handling, then at the element that still
 * has focus: a browser shows no ring on a button that was clicked.
 */
function guessKeyboard(doc: Document): boolean {
  const event = doc.defaultView?.event;
  if (event && /^key/.test(event.type)) return true;
  /* Enter or Space on a button sends a click too, with no clicks counted. */
  if (event?.type === 'click') return (event as MouseEvent).detail === 0;
  if (event && /^(pointer|mouse|touch)(down|up|start|end)$/.test(event.type)) return false;
  const active = doc.activeElement;
  if (!active || active === doc.body || active.matches(FIELDS)) return true;
  return active.matches(':focus-visible');
}

function trackDocument(doc: Document): Last {
  const known = lastByDocument.get(doc);
  if (known) return known;
  const last: Last = { keyboard: guessKeyboard(doc), pressed: [], left: null };
  lastByDocument.set(doc, last);

  doc.addEventListener('pointerdown', (event) => {
    last.keyboard = false;
    last.pressed = event.composedPath();
    const field = fieldOf(event);
    if (field && hasFocus(field)) mark(field, last);
  }, true);

  doc.addEventListener('keydown', (event) => {
    if (!event.ctrlKey && !event.metaKey && MOVES.test(event.key)) {
      last.keyboard = true;
      /* Clicked first, then used with the keys: from here the ring is needed. */
      const field = fieldOf(event);
      if (field?.localName === 'select') field.removeAttribute(TYPING);
    }
  }, true);

  /* Typing, paste, cut, delete, dictation and other writing systems all end up here. Autofill may send only `input`. */
  const edited = (event: Event) => {
    const field = fieldOf(event);
    /* Chrome sends beforeinput from a read-only field too. */
    if (!field || field.localName === 'select' || isReadOnly(field) || !hasFocus(field)) return;
    if (event.type === 'input' && !event.isTrusted) return;
    last.keyboard = false;
    field.setAttribute(TYPING, '');
  };
  doc.addEventListener('beforeinput', edited, true);
  doc.addEventListener('input', edited, true);

  /* Coming back with Tab from the address bar sends no key to the page. A click does send one. */
  doc.defaultView?.addEventListener('blur', () => { last.keyboard = true; });
  return last;
}

function trackRoot(root: Document | ShadowRoot, last: Last) {
  if (tracked.has(root)) return;
  tracked.add(root);
  root.addEventListener('focusin', (event) => {
    const field = fieldOf(event);
    /* Back in the window: the field looks as it did. */
    const returned = field !== null && field === last.left;
    last.left = null;
    if (field && !returned) mark(field, last);
  }, true);
  root.addEventListener('focusout', (event) => {
    const field = fieldOf(event);
    if (!field) return;
    /* It still counts as focused when only the window lost focus. */
    if (hasFocus(field)) last.left = field;
    else field.removeAttribute(TYPING);
  }, true);
  /* A field with autoFocus had focus before this ran. */
  const { activeElement } = root;
  if (activeElement?.matches(FIELDS)) mark(activeElement as Field, last);
}

/** Safe to call again: it does nothing for a document or shadow root it already knows. */
export function trackFieldFocus(node: Node): void {
  const doc = node.nodeType === 9 ? (node as Document) : node.ownerDocument;
  if (!doc) return;
  const last = trackDocument(doc);
  trackRoot(doc, last);
  const root = node.getRootNode();
  if (root !== doc && 'host' in root) trackRoot(root as ShadowRoot, last);
}

/** For a component around the page, so that clicks are known before the first field appears. */
export function useFieldFocusTracking(): void {
  useEffect(() => trackFieldFocus(document), []);
}

/** Every field calls this once with its ref. Effects don't run on the server, so server rendering is unaffected. */
export function useFieldFocus(ref: RefObject<Element | null>): void {
  useEffect(() => { if (ref.current) trackFieldFocus(ref.current); });
}
