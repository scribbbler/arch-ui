import useBaseUrl from '@docusaurus/useBaseUrl';
import useBrokenLinks from '@docusaurus/useBrokenLinks';

/**
 * The address of a page of this site, for components that take an `href`, such as Card and Link.
 * The build still finds it when the page is gone.
 */
export function useSiteHref(to: string): string {
  const href = useBaseUrl(to);
  useBrokenLinks().collectLink(href);
  return href;
}
