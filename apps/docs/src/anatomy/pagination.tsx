import React from 'react';
import { Pagination } from '../../../../packages/components/src/Pagination';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => <Pagination aria-label="Files" totalPages={12} currentPage={6} siblingCount={0} onChange={nothing} />,
    parts: [
      {
        name: 'Previous button',
        need: 'required',
        use: 'Goes one page back.',
        find: '.superui-pagination__item .superui-button',
        side: 'start',
      },
      {
        name: 'Page',
        need: 'required',
        use: 'Goes to that page.',
        find: '.superui-pagination__item:nth-child(2) .superui-button',
        side: 'top',
      },
      {
        name: 'Current page',
        need: 'required',
        use: 'The page people see.',
        find: '[aria-current]',
        side: 'top',
      },
      {
        name: 'More pages',
        need: 'optional',
        use: 'Stands for pages that don’t fit.',
        find: '.superui-pagination__ellipsis',
        side: 'bottom',
      },
      {
        name: 'Next button',
        need: 'required',
        use: 'Goes one page on.',
        find: '.superui-pagination__item:last-child .superui-button',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
