import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { AiMessage } from '../AiMessage';
import { AiPrompt } from '../AiPrompt';
import { clearAnnouncer } from '../test-utils/announcements';
import { AiChat, AiIntro, AiLauncher, AiStart } from '.';

const log = () => screen.getByRole('log');
const box = () => screen.getByRole('textbox');
const jump = () => screen.queryByRole('button', { name: 'Jump to latest' });
const prompt = <AiPrompt label="Ask about orders" onSend={vi.fn()} />;

/** A tap. jsdom has no PointerEvent, so the kind of pointer goes on by hand. */
const tap = (target: Element) => {
  const event = createEvent.click(target);
  Object.defineProperty(event, 'pointerType', { value: 'touch' });
  fireEvent(target, event);
};

afterEach(clearAnnouncer);

describe('AiChat', () => {
  it('is a named log that says nothing by itself', () => {
    render(<AiChat label="Help assistant"><AiMessage>Hi</AiMessage></AiChat>);
    expect(log()).toHaveAccessibleName('Help assistant');
    expect(log()).toHaveAttribute('aria-live', 'off');
  });

  it('shows the start screen until there is a message', () => {
    const { rerender } = render(<AiChat label="Helper" start="Welcome">{[]}</AiChat>);
    expect(log()).toHaveTextContent('Welcome');
    rerender(<AiChat label="Helper" start="Welcome"><AiMessage>Hi</AiMessage></AiChat>);
    expect(log()).not.toHaveTextContent('Welcome');
  });

  it('passes on className, other attributes and the ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<AiChat ref={ref} label="Helper" className="mine" data-id="7" />);
    expect(ref.current).toHaveClass('mine');
    expect(ref.current).toHaveAttribute('data-id', '7');
  });

  it('renders on a server, and has no accessibility violations', async () => {
    const chat = (
      <AiChat label="Helper" prompt={prompt}>
        <AiMessage from="person">Which plan?</AiMessage>
        <AiMessage status="thinking" />
      </AiChat>
    );
    expect(renderToString(chat)).toContain('Which plan?');
    const { container } = render(<div dir="rtl">{chat}</div>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AiChat focus', () => {
  const Example = () => {
    const [step, setStep] = React.useState<'intro' | 'start' | 'chat'>('intro');
    return (
      <AiChat
        label="Helper"
        prompt={prompt}
        start={
          step === 'intro' ? (
            <AiIntro title="Meet the helper" can={['Find an order']} cannot={['Book']} onDone={() => setStep('start')} />
          ) : (
            <AiStart title="Ask" suggestions={['Which plan?']} onSelect={() => setStep('chat')} />
          )
        }
      >
        {step === 'chat' && <AiMessage from="person">Which plan?</AiMessage>}
      </AiChat>
    );
  };

  it('goes to the message box when a pressed button disappears', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(box()).toHaveFocus();
    screen.getByRole('button', { name: 'Which plan?' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('button', { name: 'Which plan?' })).toBeNull();
    expect(box()).toHaveFocus();
  });

  it('goes to the conversation after a tap, so the on-screen keyboard stays closed', () => {
    render(<Example />);
    tap(screen.getByRole('button', { name: 'Got it' }));
    expect(log()).toHaveFocus();
  });

  it('goes to the message box after Try again', async () => {
    render(<AiChat label="Helper" prompt={prompt}><AiMessage status="failed" onRetry={vi.fn()} /></AiChat>);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(box()).toHaveFocus();
  });
});

describe('AiChat scrolling', () => {
  /* jsdom has no layout. Here a line is 20px high, and the conversation is 100px high. */
  const LINE = 20;
  const SPACE = 100;
  const heightOf = (element: Element) => Number(element.getAttribute('data-lines') ?? 0) * LINE;
  const messages = () => Array.from(log().querySelectorAll('article'));
  let scrollTop = 0;

  beforeEach(() => {
    scrollTop = 0;
    const isLog = (element: Element) => element.getAttribute('role') === 'log';
    const total = () => messages().reduce((sum, message) => sum + heightOf(message), 0);
    const limit = (value: number) => Math.max(0, Math.min(value, total() - SPACE));
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(SPACE);
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(() => Math.max(SPACE, total()));
    vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(() => limit(scrollTop));
    vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation((value) => {
      scrollTop = limit(value);
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (isLog(this)) return { top: 0, height: SPACE } as DOMRect;
      const all = messages();
      const above = all.slice(0, Math.max(0, all.indexOf(this as HTMLElement)));
      return { top: above.reduce((sum, message) => sum + heightOf(message), 0) - limit(scrollTop), height: heightOf(this) } as DOMRect;
    });
  });
  afterEach(() => vi.restoreAllMocks());

  /** Lines of each message: a question, its answer, a question, and so on. */
  const show = (...lines: number[]) => (
    <StrictMode>
      <AiChat label="Helper">
        {lines.map((count, index) => (
          <AiMessage key={index} from={index % 2 ? 'ai' : 'person'} data-lines={count}>
            {`Message ${index}`}
          </AiMessage>
        ))}
      </AiChat>
    </StrictMode>
  );
  const scrollTo = (top: number) => {
    log().scrollTop = top;
    fireEvent.scroll(log());
  };

  it('starts an old conversation at the end, and can be scrolled with the keys', () => {
    render(show(1, 10));
    expect(log().scrollTop).toBe(120);
    expect(log()).toHaveAttribute('tabindex', '0');
    expect(jump()).toBeNull();
  });

  it('is no Tab stop when everything fits', () => {
    render(show(1, 1));
    expect(log()).toHaveAttribute('tabindex', '-1');
  });

  it('follows a growing answer until the question is at the top', () => {
    const { rerender } = render(show(1, 10));
    rerender(show(1, 10, 1, 1));
    expect(log().scrollTop).toBe(160);
    rerender(show(1, 10, 1, 4));
    expect(log().scrollTop).toBe(220);
    rerender(show(1, 10, 1, 20));
    expect(log().scrollTop).toBe(220);
    expect(jump()).toBeInTheDocument();
  });

  it('puts the answer at the top when the question is tall', () => {
    const { rerender } = render(show(1, 10));
    rerender(show(1, 10, 3, 20));
    expect(log().scrollTop).toBe(280);
  });

  it('stands still while people read further up', () => {
    const { rerender } = render(show(1, 10, 1, 4));
    scrollTo(50);
    expect(jump()).toBeInTheDocument();
    rerender(show(1, 10, 1, 12));
    expect(log().scrollTop).toBe(50);
  });

  it('shows a new question wherever people were', () => {
    const { rerender } = render(show(1, 10));
    scrollTo(0);
    rerender(show(1, 10, 1));
    expect(log().scrollTop).toBe(140);
  });

  it('follows every line once people go to the end', () => {
    const { rerender } = render(show(1, 10));
    rerender(show(1, 10, 1, 20));
    scrollTo(10000);
    expect(jump()).toBeNull();
    rerender(show(1, 10, 1, 25));
    expect(log().scrollTop).toBe(640);
  });

  it('jumps to the latest, follows from there, and moves focus to the conversation', async () => {
    const { rerender } = render(show(1, 10, 1, 4));
    scrollTo(0);
    await userEvent.click(jump() as HTMLElement);
    expect(log().scrollTop).toBe(220);
    expect(log()).toHaveFocus();
    expect(jump()).toBeNull();
    rerender(show(1, 10, 1, 9));
    expect(log().scrollTop).toBe(320);
  });
});

describe('AiStart', () => {
  it('has a heading, words, your content and questions', async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <AiStart title="Ask the helper" level={1} description="It knows our products." suggestions={['Which plan?']} onSelect={onSelect}>
        <p>New here?</p>
      </AiStart>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Ask the helper' })).toBeInTheDocument();
    expect(screen.getByText('AI')).toBeInTheDocument();
    expect(screen.getByText('New here?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Which plan?' }));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Which plan?');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AiIntro', () => {
  it('lists what it can and cannot do, under real headings', async () => {
    const { container } = render(
      <AiIntro title="Meet the helper" level={2} can={['Find an order']} cannot={['Book for you']}>We keep no names.</AiIntro>
    );
    expect(screen.getByRole('region', { name: 'Meet the helper' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading').map((heading) => heading.tagName)).toEqual(['H2', 'H3', 'H3']);
    expect(screen.queryByRole('button')).toBeNull();
    const [can, cannot] = screen.getAllByRole('list');
    expect(can).toHaveTextContent('Find an order');
    expect(cannot).toHaveTextContent('Book for you');
    expect(await axe(container, { rules: { 'heading-order': { enabled: false } } })).toHaveNoViolations();
  });
});

describe('AiLauncher', () => {
  it.each(['button', 'field'] as const)('is a button that says AI in words (%s)', async (kind) => {
    const onClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(
      <AiLauncher ref={ref} kind={kind} onClick={onClick} className="mine" aria-haspopup="dialog">Ask about this order</AiLauncher>
    );
    const button = screen.getByRole('button', { name: 'AI Ask about this order' });
    expect(button).toBe(ref.current);
    expect(button).toHaveClass('mine');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });
});
