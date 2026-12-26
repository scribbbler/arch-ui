import React, { StrictMode, useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Modal, ModalHeader } from '../Modal';
import { createStyleResolver } from '../test-utils/cascade';
import { Tour, type TourProps, type TourStep } from '.';

const steps: TourStep[] = [
  { title: 'Find an order', content: 'Search by name.', target: '#search' },
  { title: 'Your bookings', target: () => document.getElementById('bookings') },
  { title: 'That is all', content: 'Have fun.' },
];

const panel = () => screen.getByRole('dialog');
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const ring = () => document.querySelector<HTMLElement>('.superui-tour__highlight');

const Page = (props: Partial<TourProps>) => {
  const [isOpen, setIsOpen] = useState(false);
  const { onClose, ...rest } = props;
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Start</button>
      <input id="search" aria-label="Search" />
      <div id="bookings">
        <a href="#all">All bookings</a>
      </div>
      <Tour
        steps={steps}
        isOpen={isOpen}
        onClose={(details) => {
          setIsOpen(false);
          onClose?.(details);
        }}
        {...rest}
      />
    </>
  );
};

const start = async (props: Partial<TourProps> = {}) => {
  render(<Page {...props} />);
  await press('Start');
};

/** jsdom has no layout, so every size comes from here. */
const boxes: Record<string, DOMRect> = {};
beforeEach(() => {
  Object.assign(boxes, { search: new DOMRect(100, 50, 200, 40), bookings: new DOMRect(400, 50, 100, 40) });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return boxes[this.id] ?? new DOMRect(0, 0, 0, 0);
  });
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Tour', () => {
  it('shows nothing until it is open, or without steps', () => {
    const { rerender } = render(<Tour steps={steps} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(<Tour steps={[]} isOpen />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('is a dialog that does not block the page', async () => {
    await start();
    expect(panel()).toHaveAccessibleName('Find an order');
    expect(panel()).toHaveAccessibleDescription('1 of 3 Search by name.');
    expect(panel()).not.toHaveAttribute('aria-modal');
    await userEvent.type(screen.getByLabelText('Search'), 'chairs');
    expect(screen.getByLabelText('Search')).toHaveValue('chairs');
    expect(panel()).toBeInTheDocument();
  });

  it('goes forward and back, and moves focus to the panel each time', async () => {
    const onStepChange = vi.fn();
    await start({ onStepChange });
    expect(panel()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    await press('Next');
    expect(panel()).toHaveAccessibleName('Your bookings');
    expect(panel()).toHaveAccessibleDescription('2 of 3');
    expect(panel()).toHaveFocus();
    await press('Next');
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    await press('Back');
    expect(panel()).toHaveAccessibleName('Your bookings');
    expect(onStepChange.mock.calls).toEqual([[1], [2], [1]]);
  });

  it('ends as done with the last button, and gives focus back', async () => {
    const onClose = vi.fn();
    await start({ onClose, defaultStep: 2 });
    await press('Got it');
    expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'done', dontShowAgain: false });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
  });

  it.each([
    ['the cross', () => press('Skip the tour')],
    ['Escape', () => userEvent.keyboard('{Escape}')],
  ])('ends as skipped with %s', async (_, leave) => {
    const onClose = vi.fn();
    await start({ onClose });
    await leave();
    expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'skipped', dontShowAgain: false });
    expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
  });

  it('hears Escape from anywhere, and leaves focus where people are', async () => {
    await start();
    await userEvent.click(screen.getByLabelText('Search'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText('Search')).toHaveFocus();
  });

  it('lets Escape close something above it first', async () => {
    const onClose = vi.fn();
    const onCloseModal = vi.fn();
    const example = (isModalOpen: boolean) => (
      <>
        <Tour isOpen steps={steps} onClose={onClose} />
        <Modal isOpen={isModalOpen} onClose={onCloseModal}>
          <ModalHeader>Book</ModalHeader>
          <button>Book</button>
        </Modal>
      </>
    );
    const { rerender } = render(example(false));
    rerender(example(true));
    await userEvent.keyboard('{Escape}');
    expect(onCloseModal).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('goes from the last button to the target with Tab, and back with Shift+Tab', async () => {
    await start();
    screen.getByRole('button', { name: 'Next' }).focus();
    await userEvent.tab();
    expect(screen.getByLabelText('Search')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(panel()).toHaveFocus();
    await press('Next');
    screen.getByRole('button', { name: 'Next' }).focus();
    await userEvent.tab();
    expect(screen.getByRole('link')).toHaveFocus();
  });

  it('starts from the first step the next time', async () => {
    await start();
    await press('Next');
    await press('Skip the tour');
    await press('Start');
    expect(panel()).toHaveAccessibleName('Find an order');
  });

  it('says if people do not want to see it again', async () => {
    const onClose = vi.fn();
    await start({ onClose, showDontShowAgain: true });
    await userEvent.click(screen.getByRole('checkbox', { name: "Don't show again" }));
    await press('Skip the tour');
    expect(onClose).toHaveBeenCalledWith({ reason: 'skipped', dontShowAgain: true });
  });

  it('is a tip with one step', () => {
    render(<Tour defaultIsOpen steps={[steps[0]]} />);
    expect(panel()).toHaveAccessibleDescription('Search by name.');
    expect(screen.getAllByRole('button').map((button) => button.textContent || button.ariaLabel)).toEqual(['Close', 'Got it']);
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('can have its step kept by the app', async () => {
    const onStepChange = vi.fn();
    const { rerender } = render(<Tour isOpen steps={steps} step={0} onStepChange={onStepChange} />);
    await press('Next');
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(panel()).toHaveAccessibleName('Find an order');
    rerender(<Tour isOpen steps={steps} step={9} />);
    expect(panel()).toHaveAccessibleName('That is all');
  });

  describe('target', () => {
    it('gets a ring that nobody can press or hear, and the panel below it', async () => {
      await start();
      expect(ring()).toHaveAttribute('aria-hidden', 'true');
      expect(ring()?.style).toMatchObject({ top: '50px', left: '100px', width: '200px', height: '40px' });
      expect(createStyleResolver(['Tour/Tour.css'])(ring() as Element, 'pointer-events')).toBe('none');
      expect(panel().style.top).toBe('90px');
    });

    it('can be a ref', () => {
      const WithRef = () => {
        const ref = useRef<HTMLButtonElement>(null);
        return (
          <>
            <button id="search" ref={ref}>Search</button>
            <Tour isOpen steps={[{ title: 'Find an order', target: ref }]} />
          </>
        );
      };
      render(<WithRef />);
      expect(ring()).toBeInTheDocument();
    });

    it('is followed when the page scrolls', async () => {
      await start();
      boxes.search = new DOMRect(100, 20, 200, 40);
      act(() => void window.dispatchEvent(new Event('scroll')));
      expect(ring()?.style.top).toBe('20px');
      expect(panel().style.top).toBe('60px');
    });

    it.each([
      ['there is none', undefined],
      ['it is not on the page', '#nowhere'],
      ['it is hidden', '#hidden'],
    ])('puts the panel in the middle when %s', (_, target) => {
      render(<><p id="hidden" /><Tour isOpen steps={[{ title: 'Hello', target }]} /></>);
      expect(panel()).toHaveClass('superui-tour--centered');
      expect(ring()).toBeNull();
    });

    it.each([
      [false, 'smooth'],
      [true, 'auto'],
    ])('is scrolled to the middle when it is off screen (reduced motion: %s)', async (matches, behavior) => {
      vi.stubGlobal('matchMedia', () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
      boxes.search = new DOMRect(100, 5000, 200, 40);
      await start();
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior });
    });
  });

  it('takes its words from labels', () => {
    render(<Tour isOpen steps={steps} labels={{ next: 'Suivant', count: (step, total) => `${step} sur ${total}` }} />);
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeInTheDocument();
    expect(screen.getByText('1 sur 3')).toBeInTheDocument();
  });

  it('passes on className, other attributes and the ref, also in StrictMode', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<StrictMode><Tour ref={ref} isOpen steps={steps} className="mine" data-testid="root" /></StrictMode>);
    expect(ref.current).toBe(screen.getByTestId('root'));
    expect(panel()).toHaveClass('mine');
    expect(panel()).toHaveFocus();
  });

  it('renders on a server', () => {
    expect(() => renderToString(<Tour isOpen steps={steps} />)).not.toThrow();
  });

  it('has no accessibility violations', async () => {
    render(<Tour isOpen steps={steps} defaultStep={1} showDontShowAgain />);
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });
});

describe('Tour — blocks the page', () => {
  const cover = () => document.querySelector<HTMLElement>('.superui-tour__cover');

  it('covers the page and is modal, only when asked', async () => {
    await start();
    expect(cover()).toBeNull();
    expect(panel()).not.toHaveAttribute('aria-modal');
  });

  it('leaves the part of the step light', async () => {
    await start({ isBlocking: true });
    expect(panel()).toHaveAttribute('aria-modal', 'true');
    expect(cover()).not.toHaveClass('superui-tour__cover--dark');
    const resolveStyle = createStyleResolver(['Tour/Tour.css']);
    expect(resolveStyle(ring() as HTMLElement, 'box-shadow')).toContain('var(--color-background-overlay)');
    expect((await axe(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });

  it('is dark all over without a part', async () => {
    await start({ isBlocking: true, defaultStep: 2 });
    expect(cover()).toHaveClass('superui-tour__cover--dark');
  });

  it('keeps Tab in the panel, both ways', async () => {
    await start({ isBlocking: true });
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    await userEvent.tab();
    expect(panel()).toContainElement(document.activeElement as HTMLElement);
    expect(screen.getByRole('button', { name: 'Next' })).not.toHaveFocus();
  });

  it('takes focus back from the page, and a press on the page does nothing', async () => {
    const onClose = vi.fn();
    await start({ isBlocking: true, onClose });
    act(() => document.getElementById('search')?.focus());
    expect(panel()).toHaveFocus();
    await userEvent.click(cover() as HTMLElement);
    expect(panel()).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ends with Escape, and lets the page scroll again', async () => {
    const onClose = vi.fn();
    await start({ isBlocking: true, onClose });
    expect(document.body.style.overflow).toBe('hidden');
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledWith({ reason: 'skipped', dontShowAgain: false });
    expect(document.body.style.overflow).toBe('');
    expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
  });
});
