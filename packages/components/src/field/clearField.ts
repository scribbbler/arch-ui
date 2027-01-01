/* Not part of the public API. See decisions/0036-share-field-behavior.md. */

/**
 * Empties a field the way a person would, so React sees one normal change, and keeps the
 * focus in it.
 */
export function clearField(field: HTMLInputElement | HTMLTextAreaElement | null) {
  if (!field) return;
  /* React keeps an eye on the field's own `value`. The one on the prototype gets past it. */
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')?.set?.call(field, '');
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.focus();
}
