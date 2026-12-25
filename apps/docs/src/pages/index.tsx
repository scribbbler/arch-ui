import React from 'react';
import Layout from '@theme/Layout';
import SiteFooter from '../components/SiteFooter';
import { CategoryCardGrid } from '../components/CategoryCard';
import { topLevelCategories } from '../data/categories';

export default function Home(): React.ReactElement {
  return (
    <Layout title="Super UI Design System" description="A design system for building consistent interfaces">
      <header className="superui-hero">
        <div className="superui-hero__grid" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="superui-hero__grid-line" />
          ))}
        </div>
        <div className="superui-hero__content">
          <h1 className="superui-hero__title">Super UI Design System</h1>
          <p className="superui-hero__version">Work in progress</p>
          <p className="superui-hero__description">
            The design system brands build on. Token-first, agent-ready, and built to be customised rather than simply themed. Any brand. Any scale.
          </p>
        </div>
      </header>

      <main className="superui-categories">
        <CategoryCardGrid items={topLevelCategories} />
        <SiteFooter />
      </main>
    </Layout>
  );
}
