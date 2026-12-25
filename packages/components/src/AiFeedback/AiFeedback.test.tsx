import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Dialog } from '../Dialog';
import { clearAnnouncer, heard } from '../test-utils/announcements';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { AiFeedback } from '.';

const up = () => screen.getByRole('button', { name: 'Yes, it helped' });
const down = () => screen.getByRole('button', { name: "No, it didn't help" });
/** On screen. The announcer has the same words. */
const thanks = () => screen.queryByText('Thank you', { selector: '.superui-ai-feedback__thanks' });
const pressed = () => [up(), down()].map((thumb) => thumb.getAttribute('aria-pressed'));

afterEach(clearAnnouncer);

describe('AiFeedback', () => {
  it('is two on/off buttons under one question', async () => {
    const onChange = vi.fn();
    render(<AiFeedback onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Did this help?' })).toBeInTheDocument();
    expect(pressed()).toEqual(['false', 'false']);
    await userEvent.click(up());
    expect(pressed()).toEqual(['true', 'false']);
    down().focus();
    await userEvent.keyboard(' ');
    expect(pressed()).toEqual(['false', 'true']);
    await userEvent.keyboard('{Enter}');
    expect(pressed()).toEqual(['false', 'false']);
    expect(onChange.mock.calls).toEqual([['up'], ['down'], [null]]);
    expect(thanks()).toBeNull();
  });

  it('works when the app keeps the rating', async () => {
    const { rerender } = render(<AiFeedback value={null} />);
    await userEvent.click(up());
    expect(pressed()).toEqual(['false', 'false']);
    rerender(<AiFeedback value="up" />);
    expect(pressed()).toEqual(['true', 'false']);
  });

  it('says thank you at once without a comment box', async () => {
    render(<AiFeedback />);
    await userEvent.click(up());
    expect(thanks()).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
    await waitFor(() => expect(heard()).toContain('Thank you'));
  });

  it('takes a comment, then gives focus back to the thumb', async () => {
    const onComment = vi.fn();
    render(<AiFeedback onComment={onComment} />);
    await userEvent.click(down());
    expect(down()).toHaveFocus();
    await waitFor(() => expect(heard()).toContain('You can add a comment after the thumbs.'));
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'What was wrong? (optional)' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Send comment' })).toBeDisabled();
    await userEvent.keyboard(' Wrong day ');
    await userEvent.click(screen.getByRole('button', { name: 'Send comment' }));
    expect(onComment).toHaveBeenCalledExactlyOnceWith('Wrong day', 'down');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(thanks()).toBeInTheDocument();
    expect(down()).toHaveFocus();
  });

  it('keeps the comment when people change their mind, and closes when they take it back', async () => {
    const onComment = vi.fn();
    render(<AiFeedback onComment={onComment} />);
    await userEvent.click(down());
    await userEvent.type(screen.getByRole('textbox'), 'Nice');
    await userEvent.click(up());
    expect(screen.getByRole('textbox', { name: 'What helped? (optional)' })).toHaveValue('Nice');
    await userEvent.click(up());
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(onComment).not.toHaveBeenCalled();
  });

  it('closes the comment with Escape or a button, and leaves a dialog around it open', async () => {
    const onClose = vi.fn();
    const onComment = vi.fn();
    render(
      <Dialog isOpen onClose={onClose} title="Helper">
        <AiFeedback onComment={onComment} />
      </Dialog>
    );
    await userEvent.click(up());
    await userEvent.type(screen.getByRole('textbox'), 'Hm{Escape}');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(up()).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    expect(onComment).not.toHaveBeenCalled();
  });

  it('can be turned off, and passes on className and the ref', async () => {
    const ref = React.createRef<HTMLDivElement>();
    const onChange = vi.fn();
    render(<AiFeedback ref={ref} className="mine" disabled onChange={onChange} />);
    await userEvent.click(up());
    expect(onChange).not.toHaveBeenCalled();
    expect(ref.current).toHaveClass('mine');
  });

  it('shows the chosen thumb in more than one way, also in high contrast', () => {
    render(<AiFeedback defaultValue="up" />);
    expect(up().innerHTML).not.toBe(down().innerHTML);
    const getStyle = createStyleResolver(['AiFeedback/AiFeedback.css']);
    for (const theme of ['light', 'dark'] as const) {
      expect(contrast(getStyle(up(), 'color'), [getStyle(up(), 'background-color')], theme)).toBeGreaterThanOrEqual(3);
    }
    const highContrast = createStyleResolver(['AiFeedback/AiFeedback.css'], {
      queries: { '(forced-colors: active)': true },
    });
    expect(highContrast(up(), 'background-color').toLowerCase()).toBe('highlight');
  });

  it('renders on a server, and has no accessibility violations', async () => {
    expect(renderToString(<AiFeedback defaultValue="down" />)).toContain('Did this help?');
    const { container } = render(<div dir="rtl"><AiFeedback onComment={vi.fn()} /></div>);
    await userEvent.click(up());
    expect(await axe(container)).toHaveNoViolations();
  });
});
