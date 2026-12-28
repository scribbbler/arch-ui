import React from 'react';
import {
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSidebar,
} from '../../../../packages/components/src/Layout';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Layout className="docs-anatomy__screen">
        <LayoutHeader>Projects</LayoutHeader>
        <LayoutSidebar aria-label="Pages">Tasks</LayoutSidebar>
        <LayoutContent as="div">Everything for this week</LayoutContent>
        <LayoutFooter>Help</LayoutFooter>
      </Layout>
    ),
    parts: [
      {
        name: 'Header',
        need: 'optional',
        use: 'Goes across the top.',
        find: '.superui-layout__header',
        side: 'top',
      },
      {
        name: 'Sidebar',
        need: 'optional',
        use: 'Room for a menu or filters.',
        find: '.superui-layout__sidebar',
        side: 'start',
      },
      {
        name: 'Content',
        need: 'required',
        use: 'The main part of the page.',
        find: '.superui-layout__content',
        side: 'end',
      },
      {
        name: 'Footer',
        need: 'optional',
        use: 'Goes across the bottom.',
        find: '.superui-layout__footer',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
