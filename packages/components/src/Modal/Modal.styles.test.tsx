import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Modal, ModalBody, ModalHeader } from './Modal';

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: ReturnType<typeof createStyleResolver>) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Modal/Modal.css'], { reducedMotion: true });

describe('Modal styles', () => {
  it.each([true, false])('is visible without its animation when animate is %s', (animate) => {
    render(<Modal isOpen onClose={() => undefined} animate={animate} />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'animation')).toBe(animate ? 'none' : '');
    expect(resolveStyle(panel, 'opacity')).not.toBe('0');
    expect(resolveStyle(panel, 'transform')).toBe('');
  });

  it('measures the panel against the screen, not its content', () => {
    render(<Modal isOpen onClose={() => undefined} size="full" />);
    const panel = screen.getByRole('dialog');
    const trap = panel.parentElement as HTMLElement;
    [trap, panel].forEach((element) => {
      expect(resolveStyle(element, 'inline-size')).toBe('100%');
      expect(resolveStyle(element, 'block-size')).toBe('100%');
    });
    expect(resolveStyle(panel, 'margin')).toMatch(/^0(px)?$/);
    expect(resolveStyle(panel, 'max-block-size')).toBe('100%');
  });

  it('scrolls content that is not in a ModalBody', () => {
    render(<Modal isOpen onClose={() => undefined} />);
    expect(resolveStyle(screen.getByRole('dialog'), 'overflow-y')).toBe('auto');
  });

  it('outlines the panel, not the whole window, when nothing inside can take focus', () => {
    render(<Modal isOpen onClose={() => undefined}>Text</Modal>);
    const panel = screen.getByRole('dialog');
    const trap = panel.parentElement as HTMLElement;
    expect(resolveStyle(trap, 'outline', ['focus-visible'])).toBe('none');
    expect(resolveStyle(panel, 'outline', ['focus-visible'], '', trap)).toContain('--color-border-focus');
  });

  it('has a close button of 36px, black text, and the title close to its text', () => {
    render(
      <Modal isOpen onClose={() => undefined}>
        <ModalHeader onClose={() => undefined}>Title</ModalHeader>
        <ModalBody>Text</ModalBody>
      </Modal>
    );
    expect(resolveStyle(screen.getByRole('button', { name: /close/i }), 'inline-size')).toBe('var(--size-control-small)');
    expect(resolveStyle(screen.getByText('Text'), 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(screen.getByText('Text'), 'padding-block-start')).toBe('var(--spacing-component-sm)');
  });
});

describe.each(['light', 'dark'] as const)('Modal colors in the %s theme', (theme) => {
  it('has readable text and stands apart from a dark page', () => {
    render(<Modal isOpen onClose={() => undefined} />);
    const panel = screen.getByRole('dialog');
    const background = createStyleResolver(['Modal/Modal.css'])(panel, 'background-color');
    expect(background).toBe('var(--modal-bg)');
    expect(contrast('var(--color-text-default)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-text-subtle)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    if (theme === 'dark') {
      expect(contrast(background, ['var(--color-background-default)'], theme)).toBeGreaterThan(1.2);
    }
  });
});

describe('Modal focus ring', () => {
  it.each([true, false])('is inside a full screen, where the window ends, and outside a smaller panel (high contrast: %s)', (isHighContrast) => {
    const resolve = createStyleResolver(['Modal/Modal.css'], { queries: { '(forced-colors: active)': isHighContrast } });
    const { rerender } = render(<Modal isOpen onClose={() => undefined} size="full">Text</Modal>);
    const offsets = () => {
      const panel = screen.getByRole('dialog');
      expect(resolve(panel, 'outline', ['focus', 'focus-visible'])).toContain('--color-border-focus');
      return [resolve(panel, 'outline-offset', ['focus', 'focus-visible']), resolve(panel, 'outline-offset', ['focus-visible'], '', panel.parentElement as HTMLElement)];
    };
    const inside = 'calc(-1 * var(--border-width-focus))';
    expect(offsets()).toEqual([inside, inside]);
    rerender(<Modal isOpen onClose={() => undefined} size="medium">Text</Modal>);
    expect(offsets()).toEqual(['var(--spacing-focus-offset)', 'var(--spacing-focus-offset)']);
  });

  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<Modal isOpen onClose={() => undefined}><ModalHeader onClose={() => undefined}>Title</ModalHeader></Modal>);
    const resolve = createStyleResolver(['Button/Button.css', 'Modal/Modal.css']);
    expect(getRings(screen.getByRole('button', { name: /close/i }), resolve)).toHaveLength(1);
  });
});

describe('Modal in high contrast mode', () => {
  it.each([
    { size: 'medium', edge: 'var(--border-width-default) solid CanvasText' },
    { size: 'full', edge: 'none' },
  ] as const)('draws an edge around the panel, but not at the edge of the screen ($size)', ({ size, edge }) => {
    render(<Modal isOpen onClose={() => undefined} size={size} />);
    const resolve = createStyleResolver(['Modal/Modal.css'], { queries: { '(forced-colors: active)': true } });
    expect(resolve(screen.getByRole('dialog'), 'outline') || 'none').toBe(edge);
  });
});
