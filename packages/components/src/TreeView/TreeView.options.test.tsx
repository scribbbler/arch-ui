import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TreeView, type TreeViewProps } from './TreeView';

const onRename = vi.fn();
function Recipes(props: Partial<TreeViewProps>) {
  const [open, setOpen] = useState(['glazes']);
  return (
    <TreeView
      aria-label="Recipes"
      {...props}
      onToggle={(id) => setOpen(open.includes(id) ? open.filter((o) => o !== id) : [...open, id])}
      items={[
        { id: 'glazes', label: 'Glazes', isExpanded: open.includes('glazes'), children: [
          { id: 'celadon', label: 'Celadon', endEnhancer: <button type="button" onClick={onRename}>Rename celadon</button> },
          { id: 'crystal', label: 'Crystal', endEnhancer: <button type="button">Rename crystal</button> },
        ] },
        { id: 'clays', label: 'Clays', isExpanded: open.includes('clays'), children: [{ id: 'cup', label: <input aria-label="Name" /> }] },
        { id: 'tools', label: 'Tools' },
      ]}
    />
  );
}
const row = (name: string) => screen.getByRole('treeitem', { name });

describe('TreeView — typing', () => {
  it('jumps to the next match, goes around, and reads a word', async () => {
    render(<Recipes />);
    await userEvent.tab();
    await userEvent.keyboard('c');
    expect(row('Celadon')).toHaveFocus();
    await userEvent.keyboard('c');
    expect(row('Crystal')).toHaveFocus();
  });

  it('reads letters typed quickly as one word', async () => {
    render(<Recipes />);
    await userEvent.tab();
    await userEvent.keyboard('cr');
    expect(row('Crystal')).toHaveFocus();
  });

  it('leaves shortcuts and letters without a match alone', async () => {
    render(<Recipes />);
    await userEvent.tab();
    await userEvent.keyboard('z{Control>}t{/Control}');
    expect(screen.getAllByRole('treeitem')[0]).toHaveFocus();
  });
});

describe('TreeView — controls in a row', () => {
  it('reaches those of the current row with Tab, and skips the others', async () => {
    const onSelect = vi.fn();
    render(<><Recipes selectedId="celadon" onSelect={onSelect} /><button type="button">After</button></>);
    await userEvent.tab();
    expect(row('Celadon')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Rename celadon' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('follows the current row', async () => {
    render(<Recipes selectedId="celadon" />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Rename crystal' })).toHaveFocus();
  });
});

describe('TreeView — looks', () => {
  it('keeps closed branches in the page, but out of the way', async () => {
    render(<Recipes keepClosed />);
    expect(document.querySelector('input')).not.toBeVisible();
    row('Clays').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(row('Tools')).toHaveFocus();
    await userEvent.click(screen.getByText('Clays'));
    await userEvent.type(screen.getByRole('textbox'), 'Mug');
    await userEvent.click(screen.getByText('Clays'));
    await userEvent.click(screen.getByText('Clays'));
    expect(screen.getByRole('textbox')).toHaveValue('Mug');
  });

  it('draws lines and takes own icons', () => {
    render(<Recipes showGuides openIcon={<svg data-testid="open" />} closedIcon={<svg data-testid="closed" />} />);
    expect(document.querySelectorAll('.superui-tree-view__group--indent-guides')).toHaveLength(1);
    expect(screen.getAllByTestId('open')).toHaveLength(1);
    expect(screen.getAllByTestId('closed')).toHaveLength(1);
  });

  it('passes axe', async () => {
    const { container } = render(<Recipes keepClosed showGuides />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
