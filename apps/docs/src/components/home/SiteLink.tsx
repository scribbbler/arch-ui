import React from 'react';
import { Link, type LinkProps } from '../../../../../packages/components/src/Link';
import { useSiteHref } from './useSiteHref';

/** Our own Link, to a page of this site. */
export default function SiteLink({ to, ...rest }: Omit<LinkProps, 'href'> & { to: string }): React.ReactElement {
  return <Link href={useSiteHref(to)} {...rest} />;
}
