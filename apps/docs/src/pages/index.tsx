import React from 'react';
import Layout from '@theme/Layout';
import { HtmlClassNameProvider } from '@docusaurus/theme-common';
import SiteFooter from '../components/SiteFooter';
import Agents from '../components/home/Agents';
import Opening from '../components/home/Opening';
import Start from '../components/home/Start';
import Theming from '../components/home/Theming';
import Tiles from '../components/home/Tiles';
import Together from '../components/home/Together';
import '../components/home/home.css';

/** The homepage, from top to bottom. */
export default function Home(): React.ReactElement {
  return (
    <HtmlClassNameProvider className="home-page">
      <Layout description="Super UI is an open source design system for websites and apps: buttons, forms, colors and icons that fit together.">
        <main className="home">
          <Opening />
          <Together />
          <Tiles />
          <Theming />
          <Agents />
          <Start />
          <div className="home__inner">
            <SiteFooter />
          </div>
        </main>
      </Layout>
    </HtmlClassNameProvider>
  );
}
