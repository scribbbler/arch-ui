/* Not part of the public API. See decisions/0057-send-form-values-without-page-language.md. */

interface FormValueProps {
  /** Without a name, a form doesn't send the value. */
  name: string | undefined;
  /** What a server gets. It never depends on the language of the page. */
  value: string | number | null | undefined;
  disabled: boolean | undefined;
}

/** What a field sends with its form, when people see something else. An empty field sends an empty text. */
export function FormValue({ name, value, disabled }: FormValueProps) {
  if (!name) return null;
  return <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />;
}
