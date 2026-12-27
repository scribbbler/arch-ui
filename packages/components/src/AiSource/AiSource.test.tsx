import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { AiSource, AiSourceList, isSafeAiLink } from '.';

describe('isSafeAiLink', () => {
  it.each(['https://example.com/a', 'http://example.com', '/guides', 'guides#top', '#top', '?page=2', 'mailto:hi@example.com', 'tel:+15550100'])(
    'allows %s',
    (href) => expect(isSafeAiLink(href)).toBe(true)
  );
  it.each([undefined, '', '  ', 'javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', '\u0001javascript:alert(1)', 'data:text/html,hi', 'vbscript:x', 'file:///etc', 'blob:https://a/b', 'https://'])(
    'stops %j',
    (href) => expect(isSafeAiLink(href)).toBe(false)
  );
});

describe('AiSource', () => {
  it('is a link named by its title, not only its number', () => {
    render(<AiSource number={2} title="Delivery guide" href="/delivery" />);
    expect(screen.getByRole('link')).toHaveAccessibleName('Source 2 Delivery guide');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/delivery');
  });

  it('says that it opens a new tab', () => {
    render(<AiSource title="Delivery guide" href="/delivery" opensNewTab />);
    const link = screen.getByRole('link');
    expect(link).toHaveAccessibleName('Source Delivery guide, opens in a new tab');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('is text without a link when it is gone, unsafe or has no address', () => {
    const { container, rerender } = render(<AiSource title="Delivery guide" href="/delivery" isUnavailable />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(container).toHaveTextContent('Source Delivery guide, No longer available');
    rerender(<AiSource title="Delivery guide" href="javascript:alert(1)" />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.innerHTML).not.toContain('javascript');
    rerender(<AiSource title="Delivery guide" />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('passes on className and the ref', () => {
    const ref = React.createRef<HTMLElement>();
    render(<AiSource ref={ref} className="mine" title="Delivery guide" href="/delivery" />);
    expect(ref.current).toBe(screen.getByRole('link'));
    expect(ref.current).toHaveClass('mine');
  });
});

describe('AiSourceList', () => {
  const items = [
    { title: 'Delivery guide', href: '/delivery', detail: 'Page 12', excerpt: 'Delivery takes 3 days.' },
    { title: 'Holiday calendar', href: 'javascript:alert(1)' },
    { title: 'Winter times', href: '/winter', isUnavailable: true },
  ];

  it('lists the sources by title', () => {
    render(<AiSourceList items={items} />);
    expect(screen.getByRole('list', { name: 'Sources' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText('No longer available')).toBeInTheDocument();
  });

  it('is no landmark, so a conversation can have many', async () => {
    const { container } = render(<><AiSourceList items={items} /><AiSourceList items={items} /></>);
    expect(screen.getAllByRole('list', { name: 'Sources' })).toHaveLength(2);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is a landmark with your own name', () => {
    render(<AiSourceList items={items} aria-label="Sources about delivery" />);
    const region = screen.getByRole('region', { name: 'Sources about delivery' });
    expect(within(region).getByRole('list', { name: 'Sources' })).toBeInTheDocument();
  });

  it('opens and closes the passage', async () => {
    render(<AiSourceList items={items} />);
    const toggle = screen.getByRole('button', { name: 'Show the passage Delivery guide' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Delivery takes 3 days.')).not.toBeVisible();
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAccessibleName('Hide the passage Delivery guide');
    expect(screen.getByText('Delivery takes 3 days.')).toBeVisible();
    await userEvent.keyboard(' ');
    expect(screen.getByText('Delivery takes 3 days.')).not.toBeVisible();
  });

  it('takes your words, and shows nothing without sources', () => {
    const { container, rerender } = render(<AiSourceList items={items} label="Where this comes from" />);
    expect(screen.getByRole('list', { name: 'Where this comes from' })).toBeInTheDocument();
    rerender(<AiSourceList items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders on a server, and has no accessibility violations', async () => {
    const list = <AiSourceList items={items} />;
    expect(renderToString(list)).toContain('Holiday calendar');
    const { container } = render(
      <div dir="rtl">
        <p>Three days. <AiSource number={1} title="Delivery guide" href="/delivery" /></p>
        {list}
      </div>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
