import React, { useEffect } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import { useHistory, useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';

/** The old address of a page. It opens the new one, and keeps the tab and the heading. */
export default function MovedPage({ to, title }: { to: string; title: string }): React.ReactElement {
  const target = useBaseUrl(to);
  const { search, hash } = useLocation();
  const history = useHistory();

  useEffect(() => {
    history.replace(`${target}${search}${hash}`);
  }, [history, target, search, hash]);

  return (
    <Layout title={title} noFooter>
      <Head>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={target} />
      </Head>
      {/* Without JavaScript the browser goes there itself. In the head, Docusaurus would leave this out. */}
      <noscript dangerouslySetInnerHTML={{ __html: `<meta http-equiv="refresh" content="0; url=${target}">` }} />
      <main className="docs-moved">
        <h1>This page has moved</h1>
        <p>
          It is now called <Link to={to}>{title}</Link>.
        </p>
      </main>
    </Layout>
  );
}
