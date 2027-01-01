declare const process: { env: { NODE_ENV?: string } };

/** Not in production, and not where nobody can tell. */
export const isDevelopment = () => {
  try {
    /* A bundler swaps this for a string. Without one there is no `process` in a browser. */
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
};

const seen = new Set<string>();

/** Writes a warning to the console, once for each message, and never in production. */
export function warnOnce(message: string) {
  if (seen.has(message) || !isDevelopment()) return;
  seen.add(message);
  // eslint-disable-next-line no-console
  console.warn(`[Super UI] ${message}`);
}
