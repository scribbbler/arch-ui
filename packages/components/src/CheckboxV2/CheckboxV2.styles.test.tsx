import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { CheckboxV2 } from './CheckboxV2';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['CheckboxV2/CheckboxV2.css']);
const themes: Theme[] = ['light', 'dark'];
const marks = [
  ['tick', { checked: true }],
  ['dash', { indeterminate: true }],
] as const;

describe('CheckboxV2 styles', () => {
  describe.each(marks)('%s', (_name, state) => {
    const renderMark = () => {
      const { container } = render(<CheckboxV2 {...state} onChange={vi.fn()} label="Label" />);
      const box = container.querySelector('.superui-checkbox-v2__box') as HTMLElement;
      return { box, mark: box.querySelector('svg') as unknown as HTMLElement };
    };

    it('is thickened so it stays visible on 1x screens', () => {
      const { mark } = renderMark();
      expect(resolveStyle(mark, 'stroke')).toBe('currentcolor');
      expect(resolveStyle(mark, 'stroke-width')).toBe('var(--border-width-medium)');
    });

    it.each(themes)('has a color that stands out from the box in the %s theme', (theme) => {
      const { box, mark } = renderMark();
      const ratio = contrast(resolveStyle(mark, 'color'), [resolveStyle(box, 'background-color')], theme);
      expect(ratio).toBeGreaterThanOrEqual(3);
    });
  });
});
