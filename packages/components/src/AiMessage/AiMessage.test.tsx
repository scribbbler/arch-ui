import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { AiSource } from '../AiSource';
import { clearAnnouncer, heard } from '../test-utils/announcements';
import { createStyleResolver, listSources, readSource } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { AiLabel, AiMessage, type AiMessageProps, type AiMessageStatus } from '.';
import { readContent } from './readContent';

const statuses: AiMessageStatus[] = [
  'sending', 'thinking', 'streaming', 'done', 'stopped', 'failed', 'unsure', 'cannotHelp',
];
const article = () => screen.getByRole('article');

describe('AiMessage', () => {
  it('says in words that AI wrote it, and who', () => {
    render(<AiMessage name="Help assistant">Use the Team plan.</AiMessage>);
    expect(article()).toHaveAccessibleName('AI Help assistant');
    expect(screen.getByText('AI')).toBeVisible();
  });

  it('has names of its own when you give none', () => {
    const { rerender } = render(<AiMessage>Use the Team plan.</AiMessage>);
    expect(article()).toHaveAccessibleName('AI Answer');
    rerender(<AiMessage from="person">Which plan?</AiMessage>);
    expect(article()).toHaveAccessibleName('You');
    expect(screen.queryByText('AI')).toBeNull();
    rerender(<AiMessage from="person" name="Mina">Which plan?</AiMessage>);
    expect(article()).toHaveAccessibleName('Mina');
  });

  it.each([
    ['sending', 'person', 'Sending'],
    ['thinking', 'ai', 'Working on it'],
    ['streaming', 'ai', 'Writing'],
    ['stopped', 'ai', 'Stopped'],
    ['failed', 'ai', 'Something went wrong, so there is no full answer.'],
    ['failed', 'person', 'Not sent'],
    ['unsure', 'ai', 'This may be wrong. Check it before you use it.'],
    ['cannotHelp', 'ai', "I can't help with that."],
  ] as const)('%s from %s shows "%s"', (status, from, words) => {
    render(<AiMessage status={status} from={from} />);
    expect(screen.getByText(words)).toBeInTheDocument();
  });

  it('shows no extra words when it is done, or cannot help in your own words', () => {
    const { rerender } = render(<AiMessage>Use the Team plan.</AiMessage>);
    expect(article()).toHaveTextContent(/^AI AnswerUse the Team plan\.$/);
    rerender(<AiMessage status="cannotHelp">Ask at the desk.</AiMessage>);
    expect(article()).toHaveTextContent(/^AI AnswerAsk at the desk\.$/);
  });

  it('takes your own note and words', () => {
    render(<AiMessage status="unsure" note="Ask at the desk." labels={{ ai: 'KI' }}>Maybe.</AiMessage>);
    expect(screen.getByText('Ask at the desk.')).toBeInTheDocument();
    expect(screen.getByText('KI')).toBeInTheDocument();
    expect(screen.queryByText(/may be wrong/)).toBeNull();
  });

  it.each(statuses)('offers Try again only when it helps (%s)', (status) => {
    const onRetry = vi.fn();
    render(<AiMessage status={status} onRetry={onRetry} />);
    const button = screen.queryByRole('button', { name: 'Try again' });
    expect(Boolean(button)).toBe(status === 'failed' || status === 'stopped');
    if (button) fireEvent.click(button);
    expect(onRetry).toHaveBeenCalledTimes(button ? 1 : 0);
  });

  it('keeps focus when Try again goes away', () => {
    const Example = () => {
      const [status, setStatus] = React.useState<AiMessageStatus>('failed');
      return <AiMessage status={status} onRetry={() => setStatus('thinking')} />;
    };
    render(<Example />);
    fireEvent.click(screen.getByRole('button'));
    expect(article()).toHaveFocus();
  });

  it.each(statuses)('shows sources and actions only at the end (%s)', (status) => {
    render(<AiMessage status={status} sources="From the handbook" actions={<button>Copy</button>} />);
    const isBusy = ['sending', 'thinking', 'streaming'].includes(status);
    expect(Boolean(screen.queryByText('From the handbook'))).toBe(!isBusy);
    expect(Boolean(screen.queryByRole('button', { name: 'Copy' }))).toBe(!isBusy);
  });

  it('finds the direction of the text, and keeps line breaks in plain text only', () => {
    const { rerender } = render(<AiMessage>{'الطين\nالحجري'}</AiMessage>);
    const content = article().querySelector('.superui-ai-message__content');
    expect(content).toHaveAttribute('dir', 'auto');
    expect(content).toHaveClass('superui-ai-message__content--plain');
    rerender(<AiMessage><p>Team plan</p></AiMessage>);
    expect(article().querySelector('.superui-ai-message__content--plain')).toBeNull();
  });

  it('shows markup from a model as text', () => {
    const { container } = render(<AiMessage>{'<img src=x onerror=alert(1)><b>hi</b>'}</AiMessage>);
    expect(container.querySelector('img, b')).toBeNull();
    expect(screen.getByText(/<b>hi<\/b>/)).toBeInTheDocument();
  });

  it('passes on className, other attributes and the ref', () => {
    const ref = React.createRef<HTMLElement>();
    render(<AiMessage ref={ref} className="mine" data-id="7">Hi</AiMessage>);
    expect(article()).toBe(ref.current);
    expect(article()).toHaveClass('mine');
    expect(article()).toHaveAttribute('data-id', '7');
  });

  it.each(statuses)('renders on a server, and has no accessibility violations (%s)', async (status) => {
    const message = <AiMessage status={status} onRetry={() => undefined}>Use the Team plan.</AiMessage>;
    expect(renderToString(message)).toContain('Use the Team plan.');
    const { container } = render(<div dir="rtl">{message}</div>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(['light', 'dark'] as const)('has enough contrast in the %s theme', (theme) => {
    const getStyle = createStyleResolver(['AiMessage/AiMessage.css']);
    const page = 'var(--color-background-default)';
    render(<AiLabel />);
    const label = screen.getByText('AI');
    expect(contrast(getStyle(label, 'color'), [getStyle(label, 'background-color')], theme)).toBeGreaterThanOrEqual(7);
    for (const status of ['failed', 'unsure'] as const) {
      const { container, unmount } = render(<AiMessage status={status} />);
      const icon = container.querySelector('.superui-ai-message__note-icon') as Element;
      expect(contrast(getStyle(icon, 'color'), [page], theme)).toBeGreaterThanOrEqual(3);
      unmount();
    }
  });

  it('stands still with reduced motion', () => {
    const { container } = render(<AiMessage status="thinking" />);
    const dot = container.querySelector('.superui-ai-message__dots > span') as Element;
    expect(createStyleResolver(['AiMessage/AiMessage.css'], { reducedMotion: true })(dot, 'animation')).toBe('none');
  });
});

describe('AI components', () => {
  it('never make HTML from a string, and call no one (record 0028)', () => {
    const files = listSources().filter((path) => /^(Ai[A-Z]|ai-)/.test(path) && !path.endsWith('.css'));
    expect(files.length).toBeGreaterThan(15);
    const pattern = /dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|fetch\(|XMLHttpRequest|WebSocket|EventSource/;
    expect(files.filter((path) => pattern.test(readSource(path)))).toEqual([]);
  });
});

describe('AiLabel', () => {
  it('says AI, or your own word', () => {
    const { rerender } = render(<AiLabel className="mine" />);
    expect(screen.getByText('AI')).toHaveClass('mine');
    rerender(<AiLabel>IA</AiLabel>);
    expect(screen.getByText('IA')).toBeInTheDocument();
  });
});

describe('readContent', () => {
  it('pauses between blocks, and leaves out what is not part of the answer', () => {
    const { container } = render(
      <div>
        <h3>Backup</h3>
        <p>
          Takes <strong>10</strong> hours. <AiSource title="Backup guide" />
        </p>
        <ul>
          <li>Save your work</li>
          <li>Close the app</li>
        </ul>
        <svg aria-hidden="true"><text>star</text></svg>
      </div>
    );
    expect(readContent(container)).toBe('Backup. Takes 10 hours. Save your work. Close the app');
  });
});

describe('AiMessage announcements', () => {
  const wait = () => act(() => vi.advanceTimersByTime(100));
  beforeEach(() => {
    clearAnnouncer();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    clearAnnouncer();
  });

  /** Goes through the steps, and gives back everything that was said. */
  const play = (...steps: AiMessageProps[]) => {
    const view = render(<StrictMode><AiMessage {...steps[0]} /></StrictMode>);
    wait();
    steps.slice(1).forEach((step) => {
      view.rerender(<StrictMode><AiMessage {...step} /></StrictMode>);
      wait();
    });
    return heard();
  };

  it('says that it is working, then the whole answer once', () => {
    expect(
      play(
        { status: 'thinking' },
        { status: 'streaming', children: 'Use' },
        { status: 'streaming', children: 'Use stone' },
        { status: 'done', children: 'Use the Team plan.' },
        { status: 'done', children: 'Use the Team plan.' }
      )
    ).toEqual(['Working on it', 'AI answer: Use the Team plan.']);
  });

  it('says a warning with the answer', () => {
    expect(play({ status: 'streaming' }, { status: 'unsure', children: 'Maybe.', note: 'Ask us.' })).toEqual([
      'Working on it',
      'AI answer: Maybe. Ask us.',
    ]);
  });

  it('says that it cannot help, stopped or failed, and starts again', () => {
    expect(play({ status: 'thinking' }, { status: 'cannotHelp' })).toContain("AI answer: I can't help with that.");
    clearAnnouncer();
    expect(play({ status: 'streaming', children: 'Use' }, { status: 'stopped', children: 'Use' })).toEqual([
      'Working on it',
      'Stopped',
    ]);
    clearAnnouncer();
    expect(play({ status: 'thinking' }, { status: 'failed' }, { status: 'thinking' })).toEqual([
      'Working on it',
      'Something went wrong, so there is no full answer.',
      'Working on it',
    ]);
  });

  it('says when a question was not sent, but not that it is being sent', () => {
    expect(
      play({ from: 'person', status: 'sending' }, { from: 'person', status: 'failed' })
    ).toEqual(['Not sent']);
  });

  it.each(['done', 'failed', 'unsure', 'stopped'] as const)('stays quiet in an old conversation (%s)', (status) => {
    expect(play({ status, children: 'Use the Team plan.' })).toEqual([]);
  });

  it('can be turned off', () => {
    expect(play({ status: 'thinking', isAnnounced: false }, { status: 'done', children: 'Hi', isAnnounced: false })).toEqual([]);
  });
});
