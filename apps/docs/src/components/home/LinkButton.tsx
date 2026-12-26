import React from 'react';
import { Button, type ButtonProps } from '../../../../../packages/components/src/Button';
import { useSiteHref } from './useSiteHref';

/** A link to a page of this site that looks like a button. */
export default function LinkButton({ to, ...rest }: ButtonProps & { to: string }): React.ReactElement {
  return <Button as="a" href={useSiteHref(to)} {...rest} />;
}
