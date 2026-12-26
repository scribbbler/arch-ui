import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Sheet } from './Sheet';

const resolveStyle = createStyleResolver(['Sheet/Sheet.css']);
const dialog = () => screen.getByRole('dialog');

describe('Sheet — more heights', () => {
  it('goes up to the whole screen, in order, and says so', () => {
    const onHeightChange = vi.fn();
    render(<Sheet isOpen onClose={() => {}} title="Classes" heights={['full', 'small', 'xlarge']} onHeightChange={onHeightChange} />);
    const handle = screen.getByRole('button', { name: 'Resize' });
    fireEvent.click(handle);
    fireEvent.click(handle);
    expect(onHeightChange.mock.calls).toEqual([['xlarge'], ['full']]);
    expect(resolveStyle(dialog(), 'block-size')).toBe('var(--sheet-height-full)');
    expect(resolveStyle(dialog(), 'max-block-size')).toBe('100%');
    expect(resolveStyle(dialog(), 'border-radius')).toBe('0px');
  });

  it('takes sizes of the app, and keeps the names', () => {
    render(<Sheet isOpen onClose={() => {}} title="Classes" heights={['small', 'medium']} heightSizes={{ small: '12rem' }} />);
    expect(dialog().style.getPropertyValue('--sheet-height-small')).toBe('12rem');
    expect(dialog()).toHaveClass('superui-sheet--height-small');
  });

  it('has no inline style without them', () => {
    render(<Sheet isOpen onClose={() => {}} title="Classes" heights={['small', 'medium']} />);
    expect(dialog()).not.toHaveAttribute('style');
  });

  describe('while dragging', () => {
    const { offsetHeight } = Object.getOwnPropertyDescriptors(HTMLElement.prototype);
    beforeEach(() => {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { value: 192, configurable: true });
      HTMLElement.prototype.getClientRects = () => [{}] as unknown as DOMRectList;
      window.innerHeight = 1000;
    });
    afterEach(() => {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', offsetHeight);
    });

    it('leaves nothing behind when it closes in the middle, and hides the handle from nobody', () => {
      const ui = (isOpen: boolean) => (
        <Sheet isOpen={isOpen} onClose={() => {}} title="Classes" heights={['small', 'medium']} heightSizes={{ small: '192px' }} />
      );
      const { rerender } = render(ui(true));
      const handle = screen.getByRole('button', { name: 'Resize' });
      fireEvent.pointerDown(handle, { clientY: 800, button: 0, isPrimary: true });
      fireEvent.pointerMove(handle, { clientY: 700 });
      fireEvent.pointerCancel(handle);
      rerender(ui(false));
      rerender(ui(true));
      expect(dialog().style.blockSize).toBe('');
      expect(dialog().style.getPropertyValue('--sheet-height-small')).toBe('192px');
    });
  });
});
