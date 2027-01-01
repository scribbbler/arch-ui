import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { MobileHeader } from './MobileHeader';

const resolve = createStyleResolver(['MobileHeader/MobileHeader.css']);
afterEach(() => vi.restoreAllMocks());

describe('MobileHeader — actions', () => {
  it('names an icon, and shows a word without one', async () => {
    const share = vi.fn();
    const done = vi.fn();
    const { container } = render(
      <MobileHeader
        title="Photo"
        actionIcon={<svg />}
        onAction={() => undefined}
        actionLabel="More"
        actions={[
          { label: 'Share', icon: <svg />, onClick: share },
          { label: 'Done', onClick: done, disabled: true },
        ]}
      />
    );
    expect(screen.getAllByRole('button').map((item) => item.getAttribute('aria-label') ?? item.textContent)).toEqual(['More', 'Share', 'Done']);
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(share).toHaveBeenCalledOnce();
    expect(done).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('MobileHeader — size of the buttons', () => {
  it.each([false, true])('are large enough for a thumb, over a map too (%s)', (isFloating) => {
    render(
      <MobileHeader title="Photo" isFloating={isFloating} onBack={() => undefined} actions={[{ label: 'Save', onClick: () => undefined }]} />
    );
    for (const button of screen.getAllByRole('button')) {
      expect(resolve(button, 'min-inline-size')).toBe('var(--size-target-minimum)');
      expect(resolve(button, 'min-block-size')).toBe('var(--size-target-minimum)');
      expect(resolve(button, 'box-sizing')).toBe('border-box');
    }
  });
});

describe('MobileHeader — large title', () => {
  const place = (headingTop: number) =>
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const isHeading = this.tagName === 'H1';
      return { top: isHeading ? headingTop : 0, bottom: isHeading ? headingTop + 48 : 48, height: 48 } as DOMRect;
    });
  const copy = () => document.querySelector('.superui-mobile-header__title--copy') as Element;

  it('has one heading, and shows it in the bar once it is covered', () => {
    place(48);
    render(<MobileHeader title="Your orders" titleSize="large" />);
    expect(screen.getAllByRole('heading', { name: 'Your orders' })).toHaveLength(1);
    expect(copy()).toHaveAttribute('aria-hidden', 'true');
    expect(resolve(copy(), 'opacity')).toBe('0');
    place(10);
    act(() => { fireEvent.scroll(document); });
    expect(resolve(copy(), 'opacity')).toBe('1');
    place(48);
    act(() => { fireEvent.scroll(document); });
    expect(resolve(copy(), 'opacity')).toBe('0');
  });

  it('leaves the bar at the top', () => {
    render(<MobileHeader title="Your orders" titleSize="large" />);
    expect(resolve(screen.getByRole('banner'), 'position')).toBe('sticky');
    expect(resolve(screen.getByRole('banner'), 'inset-block-start')).toBe('calc(-1 * var(--mobile-header-title-height))');
  });

  it('renders on the server', () => {
    expect(renderToString(<MobileHeader title="Your orders" titleSize="large" />)).toContain('<h1');
  });
});

describe('MobileHeader — over a map', () => {
  it('lets presses through between its parts, and gives each part a fill', () => {
    render(<MobileHeader title="Cafés" isFloating titleSize="large" onBack={() => undefined} />);
    expect(resolve(screen.getByRole('banner'), 'pointer-events')).toBe('none');
    const back = screen.getByRole('button', { name: 'Back' });
    expect(resolve(back.parentElement as Element, 'pointer-events')).toBe('auto');
    expect(resolve(back, 'background-color')).toBe('var(--mobile-header-floating-bg)');
    expect(resolve(screen.getByRole('heading'), 'background-color')).toBe('var(--mobile-header-floating-bg)');
  });
});

describe('MobileHeader — without a back button', () => {
  const getRoom = (header: React.ReactElement) => {
    const { container, unmount } = render(header);
    const start = container.querySelector('.superui-mobile-header__start') as HTMLElement;
    const room = [resolve(start, 'min-inline-size'), resolve(start, 'padding-inline-start')];
    unmount();
    return room;
  };

  it('starts the title at the edge of the page, not after an empty button', () => {
    expect(getRoom(<MobileHeader title="Orders" />)).toEqual(['0px', 'var(--spacing-component-large)']);
    expect(getRoom(<MobileHeader title="Orders" titleSize="large" />)).toEqual(['0px', 'var(--spacing-component-large)']);
    expect(getRoom(<MobileHeader title="Orders" onBack={() => undefined} />)).toEqual(['var(--size-control-medium)', '']);
  });

  it('adds no room over a map', () => {
    expect(getRoom(<MobileHeader title="Orders" isFloating />)).toEqual(['0px', '0px']);
  });
});
