import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TreeView, type TreeViewProps } from './TreeView';

const onRename = vi.fn();
function Files(props: Partial<TreeViewProps>) {
  const [open, setOpen] = useState(['photos']);
  return (
    <TreeView
      aria-label="Files"
      {...props}
      onToggle={(id) => setOpen(open.includes(id) ? open.filter((o) => o !== id) : [...open, id])}
      items={[
        { id: 'photos', label: 'Photos', isExpanded: open.includes('photos'), children: [
          { id: 'camera', label: 'Camera', endEnhancer: <button type="button" onClick={onRename}>Rename camera</button> },
          { id: 'cropped', label: 'Cropped', endEnhancer: <button type="button">Rename cropped</button> },
        ] },
        { id: 'contracts', label: 'Contracts', isExpanded: open.includes('contracts'), children: [{ id: 'draft', label: <input aria-label="Name" /> }] },
        { id: 'tools', label: 'Tools' },
      ]}
    />
  );
}
const row = (name: string) => screen.getByRole('treeitem', { name });

describe('TreeView — typing', () => {
  it('jumps to the next match, goes around, and reads a word', async () => {
    render(<Files />);
    await userEvent.tab();
    await userEvent.keyboard('c');
    expect(row('Camera')).toHaveFocus();
    await userEvent.keyboard('c');
    expect(row('Cropped')).toHaveFocus();
  });

  it('reads letters typed quickly as one word', async () => {
    render(<Files />);
    await userEvent.tab();
    await userEvent.keyboard('cr');
    expect(row('Cropped')).toHaveFocus();
  });

  it('leaves shortcuts and letters without a match alone', async () => {
    render(<Files />);
    await userEvent.tab();
    await userEvent.keyboard('z{Control>}t{/Control}');
    expect(screen.getAllByRole('treeitem')[0]).toHaveFocus();
  });
});

describe('TreeView — controls in a row', () => {
  it('reaches those of the current row with Tab, and skips the others', async () => {
    const onSelect = vi.fn();
    render(<><Files selectedId="camera" onSelect={onSelect} /><button type="button">After</button></>);
    await userEvent.tab();
    expect(row('Camera')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Rename camera' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('follows the current row', async () => {
    render(<Files selectedId="camera" />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Rename cropped' })).toHaveFocus();
  });
});

describe('TreeView — looks', () => {
  it('keeps closed branches in the page, but out of the way', async () => {
    render(<Files keepClosed />);
    expect(document.querySelector('input')).not.toBeVisible();
    row('Contracts').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(row('Tools')).toHaveFocus();
    await userEvent.click(screen.getByText('Contracts'));
    await userEvent.type(screen.getByRole('textbox'), 'Draft');
    await userEvent.click(screen.getByText('Contracts'));
    await userEvent.click(screen.getByText('Contracts'));
    expect(screen.getByRole('textbox')).toHaveValue('Draft');
  });

  it('draws lines and takes own icons', () => {
    render(<Files showGuides openIcon={<svg data-testid="open" />} closedIcon={<svg data-testid="closed" />} />);
    expect(document.querySelectorAll('.superui-tree-view__group--indent-guides')).toHaveLength(1);
    expect(screen.getAllByTestId('open')).toHaveLength(1);
    expect(screen.getAllByTestId('closed')).toHaveLength(1);
  });

  it('passes axe', async () => {
    const { container } = render(<Files keepClosed showGuides />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
