import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TagGroup, type TagGroupProps } from './TagGroup';

const teams = ['Research', 'Product', 'Support'].map((label) => ({ id: label.toLowerCase(), label }));

function Removable({ start = teams, ...rest }: { start?: typeof teams } & Partial<TagGroupProps>) {
  const [tags, setTags] = useState(start);
  return <TagGroup {...rest} tags={tags} onRemove={(id) => setTags(tags.filter((tag) => tag.id !== id))} />;
}
const x = (name: string) => screen.getByRole('button', { name: `Remove ${name}` });

describe('TagGroup filters', () => {
  it('turns several on and off with a click and with keys', async () => {
    const onSelectedChange = vi.fn();
    render(<TagGroup aria-label="Team" selectionMode="multiple" defaultSelected={['research']} tags={teams} onSelectedChange={onSelectedChange} />);
    expect(screen.getByRole('group', { name: 'Team' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Research' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Product' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['research', 'product']);
    screen.getByRole('button', { name: 'Research' }).focus();
    await userEvent.keyboard(' ');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['product']);
    expect(screen.getByRole('button', { name: 'Research' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps one on in single mode, and can turn it off', async () => {
    const onSelectedChange = vi.fn();
    render(<TagGroup selectionMode="single" defaultSelected={['research']} tags={teams} onSelectedChange={onSelectedChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Product' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['product']);
    await userEvent.click(screen.getByRole('button', { name: 'Product' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it('follows `selected`', async () => {
    render(<TagGroup selectionMode="multiple" selected={['research']} tags={teams} />);
    await userEvent.click(screen.getByRole('button', { name: 'Product' }));
    expect(screen.getByRole('button', { name: 'Product' })).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('TagGroup after a tag is removed', () => {
  it('moves focus to the next close button, then the one before', async () => {
    render(<Removable />);
    x('Product').focus();
    await userEvent.keyboard('{Enter}');
    expect(x('Support')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(x('Research')).toHaveFocus();
  });

  it('moves focus to the add button after the last tag', async () => {
    render(<Removable start={teams.slice(0, 1)} onAdd={() => {}} />);
    await userEvent.click(x('Research'));
    expect(screen.getByRole('button', { name: /add/i })).toHaveFocus();
  });

  it('moves focus to the group when nothing else is left', async () => {
    render(<Removable start={teams.slice(0, 1)} aria-label="Team" />);
    await userEvent.click(x('Research'));
    expect(screen.getByRole('group', { name: 'Team' })).toHaveFocus();
  });

  it('says which tag is gone', async () => {
    render(<Removable labels={{ remove: (tag) => `Entferne ${tag}`, removed: (tag) => `${tag} entfernt` }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Entferne Research' }));
    await waitFor(() => expect(document.body).toHaveTextContent('Research entfernt'));
  });

  it('leaves focus alone when the app keeps the tag, or removes one itself', async () => {
    const { rerender } = render(<TagGroup tags={teams} onRemove={() => {}} />);
    await userEvent.click(x('Research'));
    expect(x('Research')).toHaveFocus();
    act(() => (document.activeElement as HTMLElement).blur());
    rerender(<TagGroup tags={teams.slice(0, 2)} onRemove={() => {}} />);
    expect(document.body).toHaveFocus();
  });
});

describe('TagGroup — the rest', () => {
  it('shows every tag as disabled in a disabled group', () => {
    const { container } = render(<TagGroup tags={teams} disabled onRemove={() => {}} />);
    expect(container.querySelectorAll('.superui-tag--disabled')).toHaveLength(3);
  });

  it('disables one filter', () => {
    render(<TagGroup selectionMode="multiple" tags={[{ ...teams[0], disabled: true }, teams[1]]} />);
    expect(screen.getByRole('button', { name: 'Research' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Product' })).not.toHaveAttribute('aria-disabled');
  });

  it('can be named in three ways', () => {
    const { rerender } = render(<TagGroup tags={teams} labels={{ group: 'Schlagworte' }} />);
    expect(screen.getByRole('group', { name: 'Schlagworte' })).toBeInTheDocument();
    rerender(<TagGroup tags={teams} aria-label="Team" />);
    expect(screen.getByRole('group', { name: 'Team' })).toBeInTheDocument();
    rerender(<><h2 id="h">Teams at work</h2><TagGroup tags={teams} aria-labelledby="h" /></>);
    expect(screen.getByRole('group', { name: 'Teams at work' })).toBeInTheDocument();
  });

  it('passes the size on and scrolls', () => {
    const { container } = render(<TagGroup tags={teams} size="large" overflow="scroll" />);
    expect(container.querySelectorAll('.superui-tag--large')).toHaveLength(3);
    expect(screen.getByRole('group')).toHaveClass('superui-scroll-row');
  });

  it('passes axe, and renders on a server', async () => {
    const ui = <TagGroup aria-label="Team" selectionMode="multiple" selected={['research']} tags={teams} overflow="scroll" />;
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('aria-pressed="true"');
  });
});
