import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Toast, ToastProvider, useToast, type ToastPosition } from './Toast';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Toast/Toast.css'], { reducedMotion: true });

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));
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

describe.each(['light', 'dark'] as const)('Toast contrast in the %s theme', (theme) => {
  it.each(['default', 'success', 'warning', 'danger'] as const)('has a readable text and icon in the %s variant', (variant) => {
    const { container } = render(<Toast title="Saved" variant={variant} duration={0} onClose={() => undefined} />);
    const root = container.querySelector('.superui-toast') as HTMLElement;
    const background = resolveStyle(root, 'background-color');
    expect(contrast(resolveStyle(root, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
    const icon = container.querySelector('.superui-toast__icon');
    if (variant === 'default') return expect(icon).toBeNull();
    expect(contrast(resolveStyle(icon as Element, 'color'), [background], theme)).toBeGreaterThanOrEqual(3);
  });
});

describe('Toast focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<Toast title="Saved" duration={0} onClose={() => undefined} />);
    const resolve = createStyleResolver(['Button/Button.css', 'Toast/Toast.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});

/* The usual hover and pressed layers don't show on black. These do, also on top of Button's own. */
describe.each(['light', 'dark'] as const)('Default Toast button in the %s theme', (theme) => {
  it('shows hover and press on its background, and keeps its text readable', () => {
    render(<Toast title="Saved" duration={0} onClose={() => undefined} />);
    const button = screen.getByRole('button');
    const resolve = createStyleResolver(['Button/Button.css', 'Toast/Toast.css'], { queries: { '(hover: hover)': true } });
    const surface = resolveStyle(button.closest('.superui-toast') as Element, 'background-color');
    const layers = [['hover'], ['hover', 'active'], ['active']].map((states) => resolve(button, 'background', states as never));
    expect(layers).toEqual([
      'linear-gradient(var(--color-background-inverse-hover) 0 0)',
      'linear-gradient(var(--color-background-inverse-active) 0 0)',
      'linear-gradient(var(--color-background-inverse-active) 0 0)',
    ]);
    layers.forEach((layer) => {
      expect(contrast('var(--color-text-inverse)', [surface, layer], theme)).toBeGreaterThanOrEqual(7);
      expect(contrast(layer, [surface], theme)).toBeGreaterThan(1.05);
    });
  });
});

describe('Toast text', () => {
  it('has black text and a title that is not heavy', () => {
    render(<Toast variant="success" title="Title" description="Message" onClose={() => undefined} />);
    const root = screen.getByText('Message').closest('.superui-toast') as Element;
    expect(resolveStyle(root, 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(screen.getByText('Title'), 'font-weight')).toBe('var(--typography-emphasis-medium)');
  });
});
