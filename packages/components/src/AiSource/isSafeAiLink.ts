const SAFE = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * Says if a link that a model wrote is of a kind you can show: http, https, mailto, tel, or
 * a page on the same site. It doesn't say if the page behind it can be trusted.
 *
 * @example
 * isSafeAiLink('/guides/delivery'); // true
 * isSafeAiLink('javascript:alert(1)'); // false
 */
export function isSafeAiLink(href: string | undefined): href is string {
  if (!href?.trim()) return false;
  try {
    /* Browsers ignore some hidden characters in an address. This reads it the way they do. */
    return SAFE.includes(new URL(href, 'https://same-site.invalid').protocol);
  } catch {
    return false;
  }
}
