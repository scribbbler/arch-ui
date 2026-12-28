import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Dialog } from './Dialog';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolverFor = (isShortWindow: boolean, isNarrow = false) =>
  createStyleResolver(['Dialog/Dialog.css'], {
    queries: { '(width < 600px)': isNarrow, '(max-height: 400px)': isShortWindow },
  });

const renderDialog = () => {
  render(
    <Dialog isOpen onClose={() => undefined} onConfirm={() => undefined} title="Title">
      Body
    </Dialog>
  );
  const panel = screen.getByRole('alertdialog');
  const [title, body, footer] = Array.from(panel.children);
  return { panel, title, body, footer };
};

describe('Dialog styles', () => {
  it('scrolls a long body and keeps the title and buttons in view', () => {
    const resolveStyle = resolverFor(false);
    const { title, body, footer } = renderDialog();
    expect(resolveStyle(body, 'overflow-y')).toBe('auto');
    expect(resolveStyle(body, 'flex-shrink')).toBe('');
    expect(resolveStyle(body, 'overflow-wrap')).toBe('anywhere');
    [title, footer].forEach((element) => expect(resolveStyle(element, 'flex-shrink')).toBe('0'));
  });

  it('scrolls as a whole in a short window', () => {
    const resolveStyle = resolverFor(true);
    const { panel, body } = renderDialog();
    expect(resolveStyle(panel, 'overflow')).toBe('auto');
    expect(resolveStyle(body, 'overflow-y')).toBe('visible');
    expect(resolveStyle(body, 'flex-shrink')).toBe('0');
  });

  it.each([
    { size: 'wide', isNarrow: false, transform: 'translate(-50%, -50%)' },
    { size: 'narrow', isNarrow: true, transform: 'translateX(-50%)' },
  ])('is centered in both directions in a $size window', ({ isNarrow, transform }) => {
    const resolveStyle = resolverFor(false, isNarrow);
    const { panel } = renderDialog();
    expect(resolveStyle(panel, 'transform')).toBe(transform);
    expect(resolveStyle(panel, 'inset-inline-start')).toBe('50%');
    /* The transform always moves left, so right to left starts from the left edge too. */
    panel.dir = 'rtl';
    expect(resolveStyle(panel, 'inset-inline')).toBe('auto 50%');
  });

  it('leaves room in the body for the focus ring of a full-width field', () => {
    const { body } = renderDialog();
    const resolveStyle = resolverFor(false);
    expect(resolveStyle(body, '--superui-dialog-ring-room')).toBe(
      'calc(var(--border-width-focus) + var(--spacing-focus-offset))'
    );
    expect(resolveStyle(body, 'padding')).toBe('var(--superui-dialog-ring-room)');
  });

  it('shows a focus ring on the body', () => {
    const { body } = renderDialog();
    expect(resolverFor(false)(body, 'outline', ['focus-visible'])).toContain('--color-border-focus');
  });

  it('puts the title closer to its text than to the icon above it', () => {
    const { title } = renderDialog();
    expect(resolverFor(false)(title, 'margin-block-end')).toBe('calc(-1 * var(--spacing-component-xsmall))');
  });
});

describe.each(['light', 'dark'] as const)('Dialog colors in the %s theme', (theme) => {
  it('has readable text and stands apart from a dark page', () => {
    render(<Dialog isOpen onClose={() => undefined} onConfirm={() => undefined} title="Title" />);
    const panel = screen.getByRole('alertdialog');
    const background = resolverFor(false)(panel, 'background-color');
    expect(background).toBe('var(--dialog-bg)');
    expect(contrast('var(--color-text-default)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-text-subtle)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    if (theme === 'dark') {
      expect(contrast(background, ['var(--color-background-default)'], theme)).toBeGreaterThan(1.2);
    }
  });

  it('shows the round surface behind an icon', () => {
    render(<Dialog isOpen onClose={() => undefined} onConfirm={() => undefined} title="Title" icon={<svg data-testid="icon" />} />);
    const resolveStyle = resolverFor(false);
    const surface = resolveStyle(screen.getByTestId('icon').parentElement as HTMLElement, 'background-color');
    const panel = resolveStyle(screen.getByRole('alertdialog'), 'background-color');
    expect(contrast(surface, [panel], theme)).toBeGreaterThan(1.1);
  });
});
