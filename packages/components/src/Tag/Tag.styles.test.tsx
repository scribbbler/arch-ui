import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Combobox } from '../Combobox';
import { Tag, type TagVariant } from './Tag';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'Tag/Tag.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));
const themes: Theme[] = ['light', 'dark'];
const variants: TagVariant[] = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'];

describe('Tag styles', () => {
  it('has an area to press around its cross that reaches the edges of the tag', () => {
    render(<Tag size="medium" onRemove={() => undefined}>Design</Tag>);
    const cross = screen.getByRole('button');
    expect(resolveStyle(cross, 'position')).toBe('static');
    expect(resolveStyle(cross, 'inset-block', [], '::before')).toBe('calc(-1 * var(--border-width-default))');
    expect(resolveStyle(cross, 'inline-size', [], '::before')).toContain('var(--tag-padding-x-large)');
  });

  it('is as high as a finger needs in the large size, with and without a cross', () => {
    const more = 'calc((var(--tag-height-large) - var(--size-target-minimum)) / 2 - var(--border-width-default))';
    render(<><Tag clickable size="large" onClick={() => undefined}>One</Tag><Tag clickable size="large" onClick={() => undefined} onRemove={() => undefined}>Two</Tag><Tag clickable onClick={() => undefined}>Three</Tag></>);
    const [one, two, cross, three] = screen.getAllByRole('button');
    expect(resolveStyle(one, 'inset-block', [], '::after')).toBe(more);
    expect(resolveStyle(two, 'inset-block', [], '::before')).toBe(more);
    expect(resolveStyle(cross, 'inset-block', [], '::before')).toBe(more);
    expect(resolveStyle(three, 'inset-block', [], '::after')).toBe('');
  });

  it('has a height, side padding, and rounded corners', () => {
    render(<Tag data-testid="tag">Design</Tag>);
    const tag = screen.getByTestId('tag');
    expect(resolveStyle(tag, 'height')).toBe('var(--tag-height-small)');
    expect(resolveStyle(tag, 'padding-inline')).toBe('var(--tag-padding-x-small)');
    expect(resolveStyle(tag, 'border-radius')).toBe('var(--tag-radius)');
  });

  it('has no space around it, so it lines up with what is above and below', () => {
    render(<Tag data-testid="tag">Design</Tag>);
    const tag = screen.getByTestId('tag');
    expect(resolveStyle(tag, 'margin')).toBe('');
    expect(resolveStyle(tag, 'max-inline-size')).toBe('min(var(--superui-tag-max-width, 100%), 100%)');
  });

  it('gets its room from the field in a Combobox', () => {
    render(<Combobox multi aria-label="Topics" options={[{ id: 'art', label: 'Art' }]} value={['art']} onChange={() => undefined} />);
    const box = screen.getByText('Art').closest('.superui-combobox__control') as HTMLElement;
    const resolve = createStyleResolver(['Combobox/Combobox.css']);
    expect(resolve(box, 'gap')).toBe('var(--spacing-control-gap)');
  });

  it('keeps the remove button inside the tag', () => {
    render(<Tag onRemove={() => undefined}>Design</Tag>);
    const button = screen.getByRole('button', { name: 'Remove Design' });
    expect(resolveStyle(button, 'block-size')).toBe('var(--size-icon-medium)');
    expect(resolveStyle(button, 'min-block-size')).toMatch(/^0(px)?$/);
  });

  describe.each(themes)('%s theme', (theme) => {
    it.each(variants)('keeps %s text readable at rest and on hover', (variant) => {
      render(
        <Tag data-testid="tag" variant={variant} clickable>
          Design
        </Tag>
      );
      const tag = screen.getByTestId('tag');
      const color = resolveStyle(tag, 'color');
      const background = resolveStyle(tag, 'background-color');
      const overlay = resolveStyle(tag, 'background-color', ['hover'], '::before');
      expect(contrast(color, [background], theme)).toBeGreaterThanOrEqual(4.5);
      /* The overlay covers the text as well as the background. Large drops hide the label. */
      expect(contrast(overlay, [background], theme)).toBeLessThan(1.6);
    });
  });

  it('has icons that fit its text, and room between them in the large sizes', () => {
    render(<><Tag size="small" icon={<svg data-testid="small" />}>A</Tag><Tag size="large" icon={<svg data-testid="large" />}>B</Tag></>);
    expect(resolveStyle(screen.getByTestId('small'), 'inline-size')).toBe('var(--size-icon-xsmall)');
    expect(resolveStyle(screen.getByTestId('large'), 'inline-size')).toBe('var(--size-icon-medium)');
    expect(resolveStyle(screen.getByTestId('large').closest('.superui-tag') as Element, 'gap')).toBe('var(--tag-gap-large)');
  });
});

describe('Disabled Tag', () => {
  it('has the disabled colors, no hover layer, and still shows that it is on', () => {
    render(<Tag data-testid="tag" variant="primary" clickable isChecked disabled>Design</Tag>);
    const tag = screen.getByTestId('tag');
    expect(resolveStyle(tag, 'background-color')).toBe('var(--color-background-disabled)');
    expect(resolveStyle(tag, 'color')).toBe('var(--color-text-disabled)');
    expect(resolveStyle(tag, 'cursor')).toBe('not-allowed');
    expect(resolveStyle(tag, 'background-color', ['hover'], '::before')).toBe('');
    expect(resolveStyle(tag, 'border-color')).toBe('currentcolor');
  });
});

describe('Tag focus ring', () => {
  const ring = 'var(--border-width-focus) solid var(--color-border-focus)';

  it('goes round a tag that you can press', () => {
    render(<Tag clickable>Design</Tag>);
    const tag = screen.getByRole('button');
    expect(resolveStyle(tag, 'outline', ['focus-visible'])).toBe(ring);
    expect(resolveStyle(tag, 'outline-offset', ['focus-visible'])).toBe('var(--spacing-focus-offset)');
    expect(resolveStyle(tag, 'outline', ['focus'])).toBe('');
  });

  it('goes round the whole tag when it can also be removed', () => {
    render(<Tag clickable onRemove={() => undefined}>Design</Tag>);
    const label = screen.getByRole('button', { name: 'Design' });
    expect(resolveStyle(label, 'outline', ['focus-visible'])).toMatch(/none/);
    expect(resolveStyle(label, 'outline', ['focus-visible'], '::after')).toBe(ring);
    expect(resolveStyle(label, 'outline', ['focus'], '::after')).toBe('');
  });

  it('shows exactly one ring on its remove button, whichever way Button draws its own', () => {
    render(<Tag onRemove={() => undefined}>Design</Tag>);
    const resolve = createStyleResolver(['Button/Button.css', 'Tag/Tag.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});
