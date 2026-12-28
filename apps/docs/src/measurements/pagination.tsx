import React from 'react';
import { Pagination, type PaginationProps } from '../../../../packages/components/src/Pagination';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  from: 'Pagination, Button',
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <Pagination
      size={value as PaginationProps['size']}
      aria-label={name}
      totalPages={12}
      currentPage={2}
      siblingCount={0}
      onChange={nothing}
    />
  ),
  show: (size) => (
    <Pagination
      className="docs-anatomy__hug"
      size={size as PaginationProps['size']}
      aria-label="Files"
      totalPages={3}
      currentPage={2}
      onChange={nothing}
    />
  ),
  width: 'small',
  scale: 'medium',
  darkPart: '[aria-current="page"]',
  measures: [
    {
      name: 'Height',
      find: '.superui-pagination.superui-pagination--{size} .superui-button.superui-button--{size}.superui-button--shape-square',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-pagination.superui-pagination--{size} .superui-pagination__item:last-child .superui-button.superui-button--{size}.superui-button--shape-square',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Space between',
      find: '.superui-pagination .superui-pagination__list',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-pagination.superui-pagination--{size} .superui-button.superui-button--{size}.superui-button--shape-square .superui-button__enhancer svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-pagination.superui-pagination--{size} .superui-button.superui-button--primary.superui-button--{size}.superui-button--shape-square .superui-button__label',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-pagination.superui-pagination--{size} .superui-button.superui-button--primary.superui-button--{size}.superui-button--shape-square .superui-button__label',
      property: 'line-height',
      under: 'Text size',
    },
  ],
} satisfies SizeDrawing;
