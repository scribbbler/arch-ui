import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Sheet, type SheetHeight, type SheetProps } from './Sheet';

/* Set heights, dragging, steps, and a sheet that lets people use the page. jsdom has no
   layout, so the tests say how high the sheet is and where the handle shows. */

const ALL: SheetHeight[] = ['small', 'medium', 'large'];
const button = (name: string) => screen.getByRole('button', { name });
const sheet = () => screen.getByRole('dialog');
const isAt = (height: SheetHeight) => expect(sheet()).toHaveClass(`superui-sheet--height-${height}`);

const renderSheet = (props: Partial<SheetProps> = {}) => {
  const onClose = vi.fn();
  const view = render(<Sheet isOpen title="Orders" onClose={onClose} {...props} />);
  return { onClose, ...view };
};

describe('Sheet — heights', () => {
  it('has no button and no set height by default', () => {
    renderSheet();
    expect(screen.queryByRole('button', { name: 'Resize' })).not.toBeInTheDocument();
    expect(sheet().className).toBe('superui-sheet');
    expect(sheet()).not.toHaveAttribute('style');
  });

  it('opens at the lowest height, whatever the order', () => {
    renderSheet({ heights: ['large', 'small'] });
    isAt('small');
  });

  it('goes to the next height with each press, and starts again', async () => {
    const onHeightChange = vi.fn();
    renderSheet({ heights: ALL, onHeightChange });
    await userEvent.click(button('Resize'));
    isAt('medium');
    await userEvent.click(button('Resize'));
    isAt('large');
    await userEvent.click(button('Resize'));
    isAt('small');
    expect(onHeightChange.mock.calls.flat()).toEqual(['medium', 'large', 'small']);
  });

  it('follows the arrow keys, Home and End, and stops at the ends', () => {
    renderSheet({ heights: ALL, defaultHeight: 'medium' });
    const press = (key: string) => fireEvent.keyDown(button('Resize'), { key });
    press('ArrowUp');
    isAt('large');
    press('ArrowUp');
    isAt('large');
    press('Home');
    isAt('small');
    press('ArrowDown');
    isAt('small');
    press('End');
    isAt('large');
  });

  it('says the new height', async () => {
    renderSheet({ heights: ALL, labels: { medium: 'Halb' } });
    await userEvent.click(button('Resize'));
    await waitFor(() => expect(screen.getByText('Halb')).toBeInTheDocument());
  });

  it('leaves the height to the app', async () => {
    const onHeightChange = vi.fn();
    renderSheet({ heights: ALL, height: 'small', onHeightChange });
    await userEvent.click(button('Resize'));
    expect(onHeightChange).toHaveBeenCalledWith('medium');
    isAt('small');
  });

  it('opens at its first height again next time', async () => {
    const view = (isOpen: boolean) => <Sheet isOpen={isOpen} onClose={() => {}} title="Orders" heights={ALL} />;
    const { rerender } = render(view(true));
    await userEvent.click(button('Resize'));
    rerender(view(false));
    rerender(view(true));
    isAt('small');
  });

  it('puts focus on the sheet, not on the handle', async () => {
    renderSheet({ heights: ALL });
    await waitFor(() => expect(sheet()).toHaveFocus());
  });
});

describe('Sheet — dragging', () => {
  let time = 0;
  let sizes: ReturnType<typeof vi.spyOn>[] = [];

  beforeEach(() => {
    time = 1000;
    vi.stubGlobal('innerHeight', 1000);
    const tokens = document.createElement('style');
    tokens.id = 'tokens';
    tokens.textContent = '* { --sheet-height-small: 30vh; --sheet-height-medium: 55vh; --sheet-height-large: 85vh; }';
    document.head.append(tokens);
    sizes = [
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300),
      vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList),
    ];
  });

  afterEach(() => {
    document.getElementById('tokens')?.remove();
    sizes.forEach((spy) => spy.mockRestore());
    vi.unstubAllGlobals();
  });

  const send = (type: 'pointerDown' | 'pointerMove' | 'pointerUp' | 'pointerCancel', target: Element, y: number, wait = 16) => {
    time += wait;
    const event = createEvent[type](target, { clientY: y, button: 0, isPrimary: true, pointerId: 1 });
    Object.defineProperties(event, {
      timeStamp: { value: time },
      clientY: { value: y },
      isPrimary: { value: true },
      button: { value: 0 },
    });
    act(() => { fireEvent(target, event); });
  };
  /** Drags slowly, and rests before letting go, so only the place counts. */
  const drag = (target: Element, distance: number, end: 'pointerUp' | 'pointerCancel' = 'pointerUp') => {
    send('pointerDown', target, 700);
    send('pointerMove', target, 700 + distance / 2, 200);
    send('pointerMove', target, 700 + distance, 200);
    send(end, target, 700 + distance, 200);
  };
  const handle = () => document.querySelector('.superui-sheet__handle') as Element;

  it('forgets a drag when it closes in the middle of one', () => {
    const onHeightChange = vi.fn();
    const ui = (isOpen: boolean) => <Sheet isOpen={isOpen} title="Orders" onClose={() => {}} heights={ALL} onHeightChange={onHeightChange} />;
    const { rerender } = render(ui(true));
    send('pointerDown', handle(), 700);
    send('pointerMove', handle(), 500, 200);
    expect(sheet()).toHaveClass('superui-sheet--dragging');
    rerender(ui(false));
    rerender(ui(true));
    expect(sheet()).not.toHaveClass('superui-sheet--dragging');
    expect(sheet()).not.toHaveAttribute('style');
    send('pointerMove', handle(), 400, 200);
    send('pointerUp', handle(), 400, 200);
    expect(sheet()).not.toHaveAttribute('style');
    fireEvent.click(handle());
    expect(onHeightChange.mock.calls).toEqual([['medium']]);
  });

  it('follows the finger, and stops at the closest height', () => {
    renderSheet({ heights: ALL });
    send('pointerDown', handle(), 700);
    send('pointerMove', handle(), 600, 200);
    expect(sheet()).toHaveStyle({ blockSize: '400px' });
    send('pointerMove', handle(), 500, 200);
    send('pointerUp', handle(), 500, 200);
    expect(sheet()).not.toHaveAttribute('style', expect.stringContaining('block-size'));
    isAt('medium');
  });

  it('counts a flick further than it went', () => {
    renderSheet({ heights: ALL });
    send('pointerDown', handle(), 700);
    send('pointerMove', handle(), 660);
    send('pointerMove', handle(), 620);
    send('pointerUp', handle(), 620);
    isAt('large');
  });

  it('works on the title, but not on a button in the header', () => {
    renderSheet({ heights: ALL, headerActions: <button>Share</button> });
    drag(button('Share'), -250);
    isAt('small');
    drag(screen.getByRole('heading'), -250);
    isAt('medium');
  });

  it('ignores the click that ends a drag, and takes the next one', () => {
    renderSheet({ heights: ALL });
    drag(handle(), -250);
    fireEvent.click(handle());
    isAt('medium');
    fireEvent.click(handle());
    isAt('large');
  });

  it('goes back when the browser takes over', () => {
    renderSheet({ heights: ALL });
    drag(handle(), -250, 'pointerCancel');
    isAt('small');
  });

  it('never closes unless you allow it', () => {
    const { onClose } = renderSheet({ heights: ALL });
    drag(handle(), 290);
    expect(onClose).not.toHaveBeenCalled();
    isAt('small');
  });

  it('closes with a swipe down, but not with a short one', () => {
    const { onClose } = renderSheet({ closeOnSwipe: true });
    drag(handle(), 100);
    expect(onClose).not.toHaveBeenCalled();
    drag(handle(), 200);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('asks before a swipe loses changes', () => {
    const { onClose } = renderSheet({ closeOnSwipe: true, hasUnsavedChanges: true });
    drag(handle(), 200);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog', { name: 'Discard your changes?' })).toBeInTheDocument();
  });

  it('does nothing where the handle is hidden', () => {
    renderSheet({ heights: ALL });
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([] as unknown as DOMRectList);
    drag(screen.getByRole('heading'), -250);
    isAt('small');
  });
});

describe('Sheet — steps', () => {
  function Steps() {
    const [step, setStep] = useState(1);
    return (
      <Sheet
        isOpen
        onClose={() => {}}
        title={`Title ${step}`}
        step={step}
        stepCount={3}
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        footer={<button onClick={() => setStep(step + 1)}>Next</button>}
      />
    );
  }

  it('moves focus to the title of the next step, and back', async () => {
    render(<Steps />);
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    await waitFor(() => expect(button('Close sheet')).toHaveFocus());
    await userEvent.click(button('Next'));
    expect(screen.getByRole('heading', { name: 'Title 2' })).toHaveFocus();
    await userEvent.click(button('Back'));
    expect(screen.getByRole('heading', { name: 'Title 1' })).toHaveFocus();
  });

  it('says how far along people are', () => {
    render(<Steps />);
    const bar = screen.getByRole('progressbar', { name: 'Progress' });
    expect(bar).toHaveAttribute('aria-valuetext', 'Step 1 of 3');
    expect(bar).toHaveAttribute('aria-valuenow', '33');
  });

  it('passes axe with everything on', async () => {
    const { baseElement } = renderSheet({
      heights: ALL,
      onBack: () => {},
      step: 2,
      stepCount: 3,
      headerActions: <button>Share</button>,
      footer: <button>Next</button>,
      children: 'Text',
    });
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });
});

describe('Sheet — next to the page', () => {
  it('has no backdrop, and closes on Escape but not on a click outside', async () => {
    const onClose = vi.fn();
    render(<><button>On the page</button><Sheet isOpen isBlocking={false} onClose={onClose} title="Orders" /></>);
    expect(sheet()).not.toHaveAttribute('aria-modal');
    expect(document.querySelector('.superui-overlay')).toBeNull();
    await userEvent.click(button('On the page'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it.each(['center', 'side'] as const)('has a look of its own on wide screens: %s', (wideLayout) => {
    renderSheet({ wideLayout });
    expect(sheet()).toHaveClass(`superui-sheet--wide-${wideLayout}`);
  });
});

describe('Sheet handle', () => {
  const handle = () => document.querySelector('.superui-sheet__handle');

  it('shows only when there is something to drag', () => {
    const { rerender } = render(<Sheet isOpen title="Orders" onClose={() => {}} />);
    expect(handle()).toBeNull();
    rerender(<Sheet isOpen title="Orders" onClose={() => {}} closeOnSwipe />);
    expect(handle()).not.toBeNull();
    rerender(<Sheet isOpen title="Orders" onClose={() => {}} heights={ALL} />);
    expect(handle()?.tagName).toBe('BUTTON');
  });
});
