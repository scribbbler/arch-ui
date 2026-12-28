import React from 'react';
import Layout from '@theme-original/DocItem/Layout';
import type LayoutType from '@theme/DocItem/Layout';
import type { WrapperProps } from '@docusaurus/types';
import SiteFooter from '@site/src/components/SiteFooter';
import { useOldAddress } from '@site/src/components/useOldAddress';

type Props = WrapperProps<typeof LayoutType>;

export default function LayoutWrapper(props: Props): React.ReactElement {
  useOldAddress(false);
  return (
    <>
      <Layout {...props} />
      <SiteFooter />
    </>
  );
}
