import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Tabs } from './Tabs';

const tabs = [
  { value: 'a', label: 'A', content: 'Panel A', disabled: true },
  { value: 'b', label: 'B', content: 'Panel B' },
  { value: 'c', label: 'C', content: 'Panel C' },
];
const isOpen = (name: string) => screen.getByRole('tab', { name }).getAttribute('aria-selected') === 'true';

describe('Tabs — keeps the open tab itself', () => {
  it('starts with the first one that works, and opens another', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);
    expect(isOpen('B')).toBe(true);
    fireEvent.keyDown(screen.getByRole('tab', { name: 'B' }), { key: 'ArrowRight' });
    expect(isOpen('C')).toBe(true);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel C');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('c');
  });

  it('can start with another one', () => {
    render(<Tabs tabs={tabs} defaultActiveValue="c" />);
    expect(isOpen('C')).toBe(true);
  });

  it('stays where the app says', () => {
    render(<Tabs tabs={tabs} activeValue="b" />);
    fireEvent.click(screen.getByRole('tab', { name: 'C' }));
    expect(isOpen('B')).toBe(true);
  });
});
