import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Modal } from './Modal';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Modal/Modal.css'], { reducedMotion: true });

describe('Modal styles', () => {
  it.each([true, false])('is visible without its animation when animate is %s', (animate) => {
    render(<Modal isOpen onClose={() => undefined} animate={animate} />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'animation')).toBe(animate ? 'none' : '');
    expect(resolveStyle(panel, 'opacity')).toBe('1');
    expect(resolveStyle(panel, 'transform')).toBe('translateY(0)');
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
});
