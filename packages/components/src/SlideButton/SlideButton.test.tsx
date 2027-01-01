import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { SlideButton, type SlideButtonProps } from '.';

const button = () => screen.getByRole('button');
const handle = () => button().querySelector('.superui-slide-button__handle') as HTMLElement;
const position = () =>
  handle().parentElement?.style.getPropertyValue('--superui-slide-position');
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));

const clear = () => document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
const heard = () =>
  Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);

/** jsdom has no PointerEvent, so the fields go on by hand. */
const point = (type: string, clientX: number, fields = {}, target: Element = handle()) => {
  const event = createEvent(type, target, { bubbles: true, cancelable: true });
  const all = { clientX, pointerId: 1, isPrimary: true, button: 0, ...fields };
  Object.entries(all).forEach(([key, value]) => Object.defineProperty(event, key, { value }));
  fireEvent(target, event);
};

/** The handle can travel 200px. */
const slide = (to: number, end = 'pointerup', fields = {}) => {
  point('pointerdown', 10, fields);
  point('pointermove', 10 + to, fields);
  point(end, 10 + to, fields);
  /* What a browser does after a slide. */
  if (end === 'pointerup') fireEvent.click(button());
};

const setup = (props: Partial<SlideButtonProps> = {}) => {
  const onConfirm = vi.fn();
  const view = render(<SlideButton onConfirm={onConfirm} {...props}>Slide to book</SlideButton>);
  return { onConfirm, ...view };
};

beforeEach(() => {
  clear();
  vi.useFakeTimers();
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return { width: this.matches('.superui-slide-button__rail') ? 240 : 40 } as DOMRect;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  clear();
});

describe('SlideButton', () => {
  it('is a button with a hint', () => {
    setup();
    expect(button()).toHaveAccessibleName('Slide to book');
    expect(button()).toHaveAccessibleDescription('Press twice to confirm');
    expect(button()).toHaveAttribute('type', 'button');
  });

  describe('sliding', () => {
    it('confirms at the end, once', () => {
      const { onConfirm } = setup();
      slide(200);
      expect(onConfirm).toHaveBeenCalledOnce();
      expect(button()).toHaveTextContent('Done');
    });

    it('follows the pointer, and stays in the rail', () => {
      setup();
      point('pointerdown', 10);
      point('pointermove', 110);
      expect(position()).toBe('0.5');
      point('pointermove', 900);
      expect(position()).toBe('1');
      point('pointermove', -900);
      expect(position()).toBe('0');
    });

    it('goes back when released too early, and that is not a press', () => {
      const { onConfirm } = setup();
      slide(170);
      expect(position()).toBe('0');
      expect(onConfirm).not.toHaveBeenCalled();
      expect(button()).toHaveTextContent('Slide to book');
    });

    it('can still be taken back at the end', () => {
      const { onConfirm } = setup();
      point('pointerdown', 10);
      point('pointermove', 210);
      expect(onConfirm).not.toHaveBeenCalled();
      point('pointermove', 60);
      point('pointerup', 60);
      expect(onConfirm).not.toHaveBeenCalled();
    });

    it('needs only half the way with effort="easy"', () => {
      const { onConfirm } = setup({ effort: 'easy' });
      slide(90);
      expect(onConfirm).not.toHaveBeenCalled();
      slide(110);
      expect(onConfirm).toHaveBeenCalledOnce();
    });

    it('does nothing when the browser takes over, such as to scroll', () => {
      const { onConfirm } = setup();
      slide(200, 'pointercancel');
      expect(onConfirm).not.toHaveBeenCalled();
      expect(position()).toBe('0');
    });

    it.each([
      ['another mouse button', { button: 2 }],
      ['a second finger', { isPrimary: false }],
    ])('ignores %s', (_, fields) => {
      const { onConfirm } = setup();
      point('pointerdown', 10, fields);
      point('pointermove', 210, fields);
      point('pointerup', 210, fields);
      expect(onConfirm).not.toHaveBeenCalled();
    });

    it('goes to the left in right-to-left pages', () => {
      const { onConfirm } = setup();
      /* jsdom doesn't pass the direction of the page on. */
      handle().style.direction = 'rtl';
      slide(200);
      expect(onConfirm).not.toHaveBeenCalled();
      slide(-200);
      expect(onConfirm).toHaveBeenCalledOnce();
    });

    it.each([{ disabled: true }, { status: 'loading' }, { status: 'done' }] as const)('is locked with %o', (props) => {
      const { onConfirm } = setup(props);
      slide(200);
      expect(onConfirm).not.toHaveBeenCalled();
    });
  });

  describe('pressing', () => {
    it('confirms with the second press, and says so after the first', async () => {
      const { onConfirm } = setup();
      fireEvent.click(button());
      expect(button()).toHaveAccessibleName('Slide to book Press again to confirm');
      expect(onConfirm).not.toHaveBeenCalled();
      await wait(600);
      expect(heard()).toEqual(['Press again to confirm']);
      fireEvent.click(button());
      expect(onConfirm).toHaveBeenCalledOnce();
    });

    it('takes a double click as one press', async () => {
      const { onConfirm } = setup();
      fireEvent.click(button());
      await wait(0);
      await wait(100);
      fireEvent.click(button());
      expect(onConfirm).not.toHaveBeenCalled();
    });

    it('ignores a key that is held down', () => {
      setup();
      expect(fireEvent.keyDown(button(), { key: 'Enter' })).toBe(true);
      expect(fireEvent.keyDown(button(), { key: 'Enter', repeat: true })).toBe(false);
    });

    it.each([
      ['Escape', () => fireEvent.keyDown(button(), { key: 'Escape' })],
      ['leaving the button', () => fireEvent.blur(button())],
      ['a press elsewhere', () => fireEvent.pointerDown(document.body)],
      ['starting a slide', () => slide(50)],
    ])('starts over after %s', (_, leave) => {
      setup();
      fireEvent.click(button());
      leave();
      expect(button()).not.toHaveTextContent('Press again');
    });

    it('keeps Escape to itself only after the first press', () => {
      const onKeyDown = vi.fn();
      render(<div onKeyDown={onKeyDown}><SlideButton>Slide</SlideButton></div>);
      fireEvent.click(button());
      fireEvent.keyDown(button(), { key: 'Escape' });
      expect(onKeyDown).not.toHaveBeenCalled();
      fireEvent.keyDown(button(), { key: 'Escape' });
      expect(onKeyDown).toHaveBeenCalledOnce();
    });
  });

  describe('status', () => {
    const confirmByPress = async () => {
      fireEvent.click(button());
      await wait(600);
      fireEvent.click(button());
    };

    it('shows and says that a promise is loading, then done', async () => {
      const onStatusChange = vi.fn();
      let finish = () => {};
      const { onConfirm } = setup({ onStatusChange });
      onConfirm.mockImplementation(() => new Promise<void>((resolve) => (finish = resolve)));
      slide(200);
      expect(button()).toHaveAttribute('aria-busy', 'true');
      expect(button()).toHaveAttribute('aria-disabled', 'true');
      expect(button()).toBeEnabled();
      expect(button()).toHaveTextContent('Just a moment');
      expect(position()).toBe('1');
      finish();
      await wait(0);
      await wait(100);
      expect(button()).not.toHaveAttribute('aria-busy');
      expect(button()).toHaveTextContent('Done');
      expect(onStatusChange.mock.calls).toEqual([['loading'], ['done']]);
      expect(heard()).toContain('Done');
    });

    it('lets people try again after a failure', async () => {
      const { onConfirm } = setup();
      onConfirm.mockRejectedValueOnce(new Error('offline'));
      slide(200);
      await wait(100);
      expect(button()).toHaveTextContent("That didn't work. Try again.");
      expect(position()).toBe('0');
      expect(button()).not.toHaveAttribute('aria-disabled');
      await confirmByPress();
      expect(onConfirm).toHaveBeenCalledTimes(2);
      expect(button()).toHaveTextContent('Done');
    });

    it('can be kept by the app', () => {
      const onStatusChange = vi.fn();
      const { rerender } = setup({ status: 'ready', onStatusChange });
      slide(200);
      expect(onStatusChange).toHaveBeenCalledWith('done');
      expect(button()).toHaveTextContent('Slide to book');
      rerender(<SlideButton status="done">Slide to book</SlideButton>);
      expect(button()).toHaveTextContent('Done');
      rerender(<SlideButton status="ready">Slide to book</SlideButton>);
      expect(button()).toHaveAccessibleName('Slide to book');
    });
  });

  it('takes its words from labels', () => {
    setup({ labels: { pressAgain: 'Encore une fois', hint: 'Appuyez deux fois' } });
    expect(button()).toHaveAccessibleDescription('Appuyez deux fois');
    fireEvent.click(button());
    expect(button()).toHaveTextContent('Encore une fois');
  });

  it('passes on className, other attributes, handlers and the ref', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const onKeyDown = vi.fn();
    const onBlur = vi.fn();
    render(
      <StrictMode>
        <p id="more">Costs 20 euros</p>
        <SlideButton ref={ref} className="mine" name="book" aria-describedby="more" onKeyDown={onKeyDown} onBlur={onBlur}>
          Slide
        </SlideButton>
      </StrictMode>
    );
    expect(ref.current).toBe(button());
    expect(button()).toHaveClass('mine');
    expect(button()).toHaveAttribute('name', 'book');
    expect(button()).toHaveAccessibleDescription('Press twice to confirm Costs 20 euros');
    fireEvent.keyDown(button(), { key: 'a' });
    fireEvent.blur(button());
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(onBlur).toHaveBeenCalledOnce();
  });

  it('renders on a server', () => {
    expect(renderToString(<SlideButton>Slide to book</SlideButton>)).toContain('Slide to book');
  });

  it.each(['ready', 'loading', 'done', 'failed'] as const)('has no accessibility violations (%s)', async (status) => {
    vi.useRealTimers();
    const { container } = setup({ status });
    expect(await axe(container)).toHaveNoViolations();
  });

  describe('look', () => {
    const css = ['SlideButton/SlideButton.css'];

    it.each(['primary', 'danger'] as const)('is easy to read (%s)', (kind) => {
      setup({ kind });
      const getStyle = createStyleResolver(css);
      const getToken = (part: Element, property: string) =>
        getStyle(button(), getStyle(part, property).replace(/^var\((.*)\)$/, '$1'));
      (['light', 'dark'] as const).forEach((theme) => {
        [button(), handle()].forEach((part) => {
          expect(contrast(getToken(part, 'color'), [getToken(part, 'background-color')], theme)).toBeGreaterThanOrEqual(4.5);
        });
      });
    });

    it('lets a finger scroll the page, and does not move by itself with reduced motion', () => {
      setup();
      expect(createStyleResolver(css)(handle(), 'touch-action')).toBe('pan-y');
      expect(createStyleResolver(css, { reducedMotion: true })(handle(), 'transition')).toBe('none');
    });
  });
});
