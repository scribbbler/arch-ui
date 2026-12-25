import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { Toast, ToastProvider, useToast, type ToastPosition } from './Toast';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Toast/Toast.css'], { reducedMotion: true });
const resolveMotionStyle = createStyleResolver(['Toast/Toast.css']);

const positions: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

/** Returns the last frame of a keyframes rule in Toast.css. */
function getLastFrame(name: string): CSSStyleDeclaration | undefined {
  const element = document.createElement('style');
  element.textContent = readSource('Toast/Toast.css');
  document.head.append(element);
  const keyframes = Array.from(element.sheet?.cssRules ?? []).find(
    (rule): rule is CSSKeyframesRule => 'name' in rule && rule.name === name
  );
  element.remove();
  const frames = Array.from(keyframes?.cssRules ?? []) as CSSKeyframeRule[];
  return frames.find((frame) => ['to', '100%'].includes(frame.keyText))?.style;
}

function ToastTrigger() {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast({ title: 'Saved', duration: 0 })}>
      Add toast
    </button>
  );
}

describe('Toast styles with motion', () => {
  it.each(positions)('animates in to full opacity at %s', (position) => {
    render(
      <ToastProvider position={position}>
        <ToastTrigger />
      </ToastProvider>
    );
    act(() => screen.getByRole('button', { name: 'Add toast' }).click());
    const toast = screen.getByRole('status');
    expect(toast.parentElement).toHaveClass(`superui-toast-container--${position}`);

    const animation = resolveMotionStyle(toast, 'animation');
    expect(animation).toMatch(/^superui-toast-enter var\(--motion-semantic-duration-normal\)/);
    expect(getLastFrame(animation.split(' ')[0])?.getPropertyValue('opacity')).toBe('1');
  });
});

describe('Toast styles with reduced motion', () => {
  it.each(['default', 'success', 'warning', 'danger'] as const)(
    'shows the %s toast at once, without an animation',
    (variant) => {
      render(<Toast title="Saved" variant={variant} duration={0} onClose={vi.fn()} />);
      const toast = screen.getByRole(variant === 'danger' ? 'alert' : 'status');
      expect(resolveStyle(toast, 'animation')).toBe('none');
      expect(resolveStyle(toast, 'opacity') || '1').toBe('1');
    }
  );

  it('hides the toast at once when closing, then removes it', () => {
    vi.useFakeTimers();
    try {
      const onClose = vi.fn();
      render(<Toast title="Saved" duration={0} onClose={onClose} />);
      act(() => screen.getByRole('button', { name: 'Close' }).click());
      const toast = screen.getByRole('status');
      expect(resolveStyle(toast, 'animation')).toBe('none');
      expect(resolveStyle(toast, 'opacity')).toBe('0');
      act(() => vi.advanceTimersByTime(200));
      expect(onClose).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Toast styles — size', () => {
  it('is never wider than its container, padding included', () => {
    render(<Toast title="Saved" duration={0} onClose={() => undefined} />);
    const toast = screen.getByRole('status');
    expect(resolveStyle(toast, 'box-sizing')).toBe('border-box');
    expect(resolveStyle(toast, 'max-inline-size')).toBe('100%');
  });
});
