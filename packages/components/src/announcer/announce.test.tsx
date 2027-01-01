import React, { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Dialog } from '../Dialog';
import { createStyleResolver } from '../test-utils/cascade';
import { announce, useAnnouncer } from '.';

const regions = (politeness: 'polite' | 'assertive', host: ParentNode = document) =>
  Array.from(host.querySelectorAll(`.superui-announcer[aria-live="${politeness}"]`));

const messages = (region: Element) => Array.from(region.children, (line) => line.textContent);

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
});

describe('announce', () => {
  it('adds the message to a region that was already in the page', () => {
    announce('2 files added');
    const [region] = regions('polite');
    expect(region).toBeInTheDocument();
    expect(messages(region)).toEqual([]);
    wait(100);
    expect(messages(region)).toEqual(['2 files added']);
    expect(regions('polite')).toHaveLength(1);
  });

  it('says an urgent message in a region of its own', () => {
    announce('Connection lost', { isUrgent: true });
    wait(100);
    expect(messages(regions('assertive')[0])).toEqual(['Connection lost']);
    expect(regions('polite')).toHaveLength(0);
  });

  it('says the same message twice', () => {
    announce('Moved to place 3');
    wait(100);
    const first = regions('polite')[0].firstElementChild;
    announce('Moved to place 3');
    wait(100);
    expect(messages(regions('polite')[0])).toEqual(['Moved to place 3', 'Moved to place 3']);
    expect(regions('polite')[0].firstElementChild).toBe(first);
  });

  it('keeps several messages, in order', () => {
    ['One', 'Two', 'Three'].forEach((message) => announce(message));
    wait(100);
    expect(messages(regions('polite')[0])).toEqual(['One', 'Two', 'Three']);
  });

  it('removes a message after a while, and keeps the region', () => {
    announce('Saved');
    wait(5100);
    expect(messages(regions('polite')[0])).toEqual([]);
  });

  it('ignores empty text', () => {
    announce('  ');
    wait(100);
    expect(regions('polite')).toHaveLength(0);
  });

  it('shows markup as text', () => {
    announce('<b>Report</b>');
    wait(100);
    expect(messages(regions('polite')[0])).toEqual(['<b>Report</b>']);
  });

  it('stays quiet when the page is gone before the message', () => {
    announce('Saved');
    vi.stubGlobal('document', undefined);
    expect(() => vi.advanceTimersByTime(100)).not.toThrow();
    vi.unstubAllGlobals();
  });

  it('leaves focus where it is', () => {
    render(<button>Save</button>);
    screen.getByRole('button').focus();
    announce('Saved');
    wait(100);
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('is hidden on screen, but not from screen readers', async () => {
    announce('Saved');
    wait(100);
    const [region] = regions('polite');
    const getStyle = createStyleResolver(['announcer/announcer.css']);
    expect(getStyle(region, 'clip-path')).toBe('inset(50%)');
    expect(['none', 'hidden']).not.toContain(getStyle(region, 'display'));
    expect(region).not.toHaveAttribute('aria-hidden');
    vi.useRealTimers();
    expect(await axe(region)).toHaveNoViolations();
  });
});

describe('With a dialog', () => {
  const Example = () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <button onClick={() => setIsOpen(true)}>Open</button>
        <Dialog isOpen={isOpen} title="Delete report?" onClose={() => setIsOpen(false)} onConfirm={() => undefined} />
      </>
    );
  };

  it('speaks inside the open dialog, and on the page after it closes', () => {
    render(<Example />);
    fireEvent.click(screen.getByText('Open'));
    wait(10);
    announce('Checking');
    wait(100);
    const dialog = screen.getByRole('alertdialog');
    expect(messages(regions('polite', dialog)[0])).toEqual(['Checking']);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    announce('Kept');
    wait(100);
    expect(messages(regions('polite', document)[0])).toEqual(['Kept']);
    expect(regions('polite')[0].parentElement).toBe(document.body);
  });

  it('does not lose a message when the dialog closes at the same moment', () => {
    render(<Example />);
    fireEvent.click(screen.getByText('Open'));
    wait(10);
    announce('Report deleted');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    wait(200);
    expect(messages(regions('polite')[0])).toEqual(['Report deleted']);
  });
});

describe('useAnnouncer', () => {
  const Adder = () => {
    const say = useAnnouncer();
    return <button onClick={() => say('Added')}>Add</button>;
  };

  it('has both regions ready before the first message, once each', () => {
    render(<StrictMode><Adder /><Adder /></StrictMode>);
    expect(regions('polite')).toHaveLength(1);
    expect(regions('assertive')).toHaveLength(1);
    fireEvent.click(screen.getAllByRole('button')[0]);
    wait(100);
    expect(messages(regions('polite')[0])).toEqual(['Added']);
  });

  it('works on a server', () => {
    expect(renderToString(<Adder />)).toBe('<button>Add</button>');
    vi.stubGlobal('document', undefined);
    expect(() => announce('Added')).not.toThrow();
    vi.unstubAllGlobals();
  });
});
