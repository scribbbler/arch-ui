import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { clearAnnouncer, heard } from '../test-utils/announcements';
import { createStyleResolver } from '../test-utils/cascade';
import { AiPrompt, AiSuggestions, type AiPromptProps } from '.';

const box = () => screen.getByRole('textbox');
const send = () => screen.getByRole('button', { name: 'Send' });
const stop = () => screen.getByRole('button', { name: 'Stop' });

const setup = (props: Partial<AiPromptProps> = {}) => {
  const onSend = vi.fn();
  const view = render(<AiPrompt label="Ask about glazes" onSend={onSend} {...props} />);
  const update = (next: Partial<AiPromptProps>) =>
    view.rerender(<AiPrompt label="Ask about glazes" onSend={onSend} {...props} {...next} />);
  return { onSend, user: userEvent.setup(), ...view, update };
};

/** jsdom has no PointerEvent, so the kind of pointer goes on by hand. */
const tap = (target: Element) => {
  for (const type of ['pointerDown', 'click'] as const) {
    const event = createEvent[type](target);
    Object.defineProperty(event, 'pointerType', { value: 'touch' });
    fireEvent(target, event);
  }
};

afterEach(clearAnnouncer);

describe('AiPrompt', () => {
  it('has a visible label, or a hidden one', () => {
    const { update } = setup();
    expect(box()).toHaveAccessibleName('Ask about glazes');
    expect(screen.getByText('Ask about glazes')).toHaveClass('superui-ai-prompt__label');
    update({ isLabelHidden: true });
    expect(box()).toHaveAccessibleName('Ask about glazes');
    expect(screen.getByText('Ask about glazes').parentElement).toHaveClass('superui-visually-hidden');
  });

  it('sends with Enter, without spaces around it, then is empty and keeps focus', async () => {
    const { onSend, user } = setup();
    await user.type(box(), '  Which blue is safe? {Enter}');
    expect(onSend).toHaveBeenCalledExactlyOnceWith('Which blue is safe?');
    expect(box()).toHaveValue('');
    expect(box()).toHaveFocus();
  });

  it('adds a line with Shift+Enter', async () => {
    const { onSend, user } = setup();
    await user.type(box(), 'One{Shift>}{Enter}{/Shift}two');
    expect(box()).toHaveValue('One\ntwo');
    expect(onSend).not.toHaveBeenCalled();
  });

  it.each([
    ['most browsers', { isComposing: true }],
    ['Safari', { keyCode: 229 }],
  ])('does not send while a Japanese or Chinese word is being typed (%s)', (_, fields) => {
    const { onSend } = setup({ defaultValue: '陶芸' });
    const isNotPrevented = fireEvent.keyDown(box(), { key: 'Enter', ...fields });
    expect(onSend).not.toHaveBeenCalled();
    expect(isNotPrevented).toBe(true);
    fireEvent.keyDown(box(), { key: 'Enter' });
    expect(onSend).toHaveBeenCalledExactlyOnceWith('陶芸');
  });

  it('sends with the button, and focus goes back to the box', async () => {
    const { onSend, user } = setup();
    expect(send()).toBeDisabled();
    await user.type(box(), '   ');
    expect(send()).toBeDisabled();
    await user.type(box(), 'Hello');
    await user.click(send());
    expect(onSend).toHaveBeenCalledExactlyOnceWith('Hello');
    expect(box()).toHaveFocus();
  });

  it('does not send nothing', async () => {
    const { onSend, user } = setup();
    await user.type(box(), '  {Enter}');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('works when the app keeps the text', async () => {
    const onChange = vi.fn();
    const { onSend, user, update } = setup({ value: 'Hello', onChange });
    await user.type(box(), '!');
    expect(onChange).toHaveBeenLastCalledWith('Hello!');
    expect(box()).toHaveValue('Hello');
    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledWith('Hello');
    expect(onChange).toHaveBeenLastCalledWith('');
    update({ value: '' });
    expect(box()).toHaveValue('');
  });

  it('has Stop in the place of Send, next in the Tab order', async () => {
    const onStop = vi.fn();
    const { user } = setup({ isWorking: true, onStop });
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull();
    await user.click(box());
    await user.tab();
    expect(stop()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onStop).toHaveBeenCalledOnce();
    expect(box()).toHaveFocus();
  });

  it('keeps the text and says why when Enter is pressed too early', async () => {
    const { onSend, user, update } = setup({ isWorking: true, onStop: vi.fn(), note: 'AI can make mistakes.' });
    expect(box()).toHaveAccessibleDescription('AI can make mistakes.');
    await user.type(box(), 'And red?{Enter}');
    expect(onSend).not.toHaveBeenCalled();
    expect(box()).toHaveValue('And red?');
    expect(box()).toHaveAccessibleDescription('Wait for the answer, or press Stop.');
    await waitFor(() => expect(heard()).toEqual(['Wait for the answer, or press Stop.']));
    update({ isWorking: false });
    expect(box()).toHaveAccessibleDescription('AI can make mistakes.');
    expect(send()).toBeEnabled();
  });

  it('does not press Stop with the second half of a double-click', () => {
    const onStop = vi.fn();
    setup({ isWorking: true, onStop });
    fireEvent.click(stop(), { detail: 2 });
    expect(onStop).not.toHaveBeenCalled();
    fireEvent.click(stop(), { detail: 1 });
    expect(onStop).toHaveBeenCalledOnce();
  });

  it('gives focus back when the answer comes while Stop has it', () => {
    const { update } = setup({ isWorking: true, onStop: vi.fn() });
    act(() => stop().focus());
    update({ isWorking: false });
    expect(box()).toHaveFocus();
  });

  it('leaves the on-screen keyboard closed after a tap', () => {
    setup({ isWorking: true, onStop: vi.fn() });
    tap(stop());
    expect(box()).not.toHaveFocus();
  });

  it('can be turned off', () => {
    setup({ disabled: true, defaultValue: 'Hello' });
    expect(box()).toBeDisabled();
    expect(send()).toBeDisabled();
  });

  it('lets your own key handler go first', () => {
    const { onSend } = setup({ defaultValue: 'Hi', onKeyDown: (event) => event.preventDefault() });
    fireEvent.keyDown(box(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('passes on className to the root, and the ref and other attributes to the box', () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    const { container } = setup({ className: 'mine', maxLength: 400, id: 'ask' });
    expect(container.firstChild).toHaveClass('mine');
    expect(box()).toHaveAttribute('maxlength', '400');
    expect(box()).toHaveAttribute('id', 'ask');
    render(<AiPrompt ref={ref} label="Other" onSend={vi.fn()} />);
    expect(ref.current).toBe(screen.getByLabelText('Other'));
  });

  it('shows a ring after Tab, and a thick outline while typing', () => {
    const { container } = setup();
    const getStyle = createStyleResolver(['AiPrompt/AiPrompt.css'], { queries: { '(height < 400px)': false } });
    const frame = container.querySelector('.superui-ai-prompt__box') as Element;
    act(() => box().focus());
    box().removeAttribute('data-typing');
    expect(getStyle(frame, 'outline')).toBe('var(--border-width-focus) solid var(--color-border-focus)');
    box().setAttribute('data-typing', '');
    expect(getStyle(frame, 'outline')).toBe('var(--border-width-strong) solid var(--color-field-border-typing)');
  });

  it('renders on a server, and has no accessibility violations', async () => {
    const example = <AiPrompt label="Ask" onSend={vi.fn()} onStop={vi.fn()} isWorking note="AI can make mistakes." />;
    expect(renderToString(example)).toContain('Stop');
    const { container } = render(<div dir="rtl">{example}</div>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AiSuggestions', () => {
  const items = ['Which class is easiest?', 'How long is a firing?'];

  it.each(['list', 'inline'] as const)('calls onSelect with the question (%s)', async (layout) => {
    const onSelect = vi.fn();
    const { container } = render(<AiSuggestions items={items} layout={layout} onSelect={onSelect} />);
    expect(screen.getByRole('list', { name: 'Suggested questions' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: items[1] }));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[1]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is named by its label, and shows nothing without questions', () => {
    const { container, rerender } = render(<AiSuggestions label="Try asking" items={items} onSelect={vi.fn()} />);
    expect(screen.getByRole('list', { name: 'Try asking' })).toBeInTheDocument();
    rerender(<AiSuggestions items={[]} onSelect={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
