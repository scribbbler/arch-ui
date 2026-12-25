import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TagGroup, type TagGroupProps } from './TagGroup';

const clays = ['Raku', 'Porcelain', 'Stoneware'].map((label) => ({ id: label.toLowerCase(), label }));

function Removable({ start = clays, ...rest }: { start?: typeof clays } & Partial<TagGroupProps>) {
  const [tags, setTags] = useState(start);
  return <TagGroup {...rest} tags={tags} onRemove={(id) => setTags(tags.filter((tag) => tag.id !== id))} />;
}
const x = (name: string) => screen.getByRole('button', { name: `Remove ${name}` });

describe('TagGroup filters', () => {
  it('turns several on and off with a click and with keys', async () => {
    const onSelectedChange = vi.fn();
    render(<TagGroup aria-label="Clay" selectionMode="multiple" defaultSelected={['raku']} tags={clays} onSelectedChange={onSelectedChange} />);
    expect(screen.getByRole('group', { name: 'Clay' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Raku' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Porcelain' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['raku', 'porcelain']);
    screen.getByRole('button', { name: 'Raku' }).focus();
    await userEvent.keyboard(' ');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['porcelain']);
    expect(screen.getByRole('button', { name: 'Raku' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps one on in single mode, and can turn it off', async () => {
    const onSelectedChange = vi.fn();
    render(<TagGroup selectionMode="single" defaultSelected={['raku']} tags={clays} onSelectedChange={onSelectedChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Porcelain' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['porcelain']);
    await userEvent.click(screen.getByRole('button', { name: 'Porcelain' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it('follows `selected`', async () => {
    render(<TagGroup selectionMode="multiple" selected={['raku']} tags={clays} />);
    await userEvent.click(screen.getByRole('button', { name: 'Porcelain' }));
    expect(screen.getByRole('button', { name: 'Porcelain' })).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('TagGroup after a tag is removed', () => {
  it('moves focus to the next close button, then the one before', async () => {
    render(<Removable />);
    x('Porcelain').focus();
    await userEvent.keyboard('{Enter}');
    expect(x('Stoneware')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(x('Raku')).toHaveFocus();
  });

  it('moves focus to the add button after the last tag', async () => {
    render(<Removable start={clays.slice(0, 1)} onAdd={() => {}} />);
    await userEvent.click(x('Raku'));
    expect(screen.getByRole('button', { name: /add/i })).toHaveFocus();
  });

  it('moves focus to the group when nothing else is left', async () => {
    render(<Removable start={clays.slice(0, 1)} aria-label="Clay" />);
    await userEvent.click(x('Raku'));
    expect(screen.getByRole('group', { name: 'Clay' })).toHaveFocus();
  });

  it('says which tag is gone', async () => {
    render(<Removable labels={{ remove: (tag) => `Entferne ${tag}`, removed: (tag) => `${tag} entfernt` }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Entferne Raku' }));
    await waitFor(() => expect(document.body).toHaveTextContent('Raku entfernt'));
  });

  it('leaves focus alone when the app keeps the tag, or removes one itself', async () => {
    const { rerender } = render(<TagGroup tags={clays} onRemove={() => {}} />);
    await userEvent.click(x('Raku'));
    expect(x('Raku')).toHaveFocus();
    act(() => (document.activeElement as HTMLElement).blur());
    rerender(<TagGroup tags={clays.slice(0, 2)} onRemove={() => {}} />);
    expect(document.body).toHaveFocus();
  });
});

describe('TagGroup — the rest', () => {
  it('shows every tag as disabled in a disabled group', () => {
    const { container } = render(<TagGroup tags={clays} disabled onRemove={() => {}} />);
    expect(container.querySelectorAll('.superui-tag--disabled')).toHaveLength(3);
  });

  it('disables one filter', () => {
    render(<TagGroup selectionMode="multiple" tags={[{ ...clays[0], disabled: true }, clays[1]]} />);
    expect(screen.getByRole('button', { name: 'Raku' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Porcelain' })).not.toHaveAttribute('aria-disabled');
  });

  it('can be named in three ways', () => {
    const { rerender } = render(<TagGroup tags={clays} labels={{ group: 'Schlagworte' }} />);
    expect(screen.getByRole('group', { name: 'Schlagworte' })).toBeInTheDocument();
    rerender(<TagGroup tags={clays} aria-label="Clay" />);
    expect(screen.getByRole('group', { name: 'Clay' })).toBeInTheDocument();
    rerender(<><h2 id="h">Types of clay</h2><TagGroup tags={clays} aria-labelledby="h" /></>);
    expect(screen.getByRole('group', { name: 'Types of clay' })).toBeInTheDocument();
  });

  it('passes the size on and scrolls', () => {
    const { container } = render(<TagGroup tags={clays} size="large" overflow="scroll" />);
    expect(container.querySelectorAll('.superui-tag--lg')).toHaveLength(3);
    expect(screen.getByRole('group')).toHaveClass('superui-scroll-row');
  });

  it('passes axe, and renders on a server', async () => {
    const ui = <TagGroup aria-label="Clay" selectionMode="multiple" selected={['raku']} tags={clays} overflow="scroll" />;
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('aria-pressed="true"');
  });
});
