import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { FileUpload, type FileUploadItem, type FileUploadProps } from '.';

const team: FileUploadItem = { id: '1', name: 'team.jpg', previewUrl: '/team.jpg' };
const nothing = () => undefined;
const zone = () => document.querySelector('.superui-file-upload__zone');
const input = () => document.querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;

function Photo({ start = [], ...props }: Partial<FileUploadProps> & { start?: FileUploadItem[] }) {
  const [items, setItems] = useState(start);
  return (
    <FileUpload
      aria-label="Photo"
      hideZoneWhenFull
      items={items}
      onDrop={(files) => setItems([...items, ...files.map(({ name }) => ({ id: name, name }))])}
      onRemove={(item) => setItems(items.filter(({ id }) => id !== item.id))}
      {...props}
    >
      Choose a photo
    </FileUpload>
  );
}

describe('layout', () => {
  it.each(['list', 'compact', 'grid'] as const)('shows the same words and buttons as a %s', async (layout) => {
    const { container } = render(
      <FileUpload aria-label="Photos" layout={layout} multiple items={[team, { id: '2', name: 'office.jpg', status: 'failed' }]} onRemove={nothing} onRetry={nothing}>
        Choose
      </FileUpload>
    );
    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual(['team.jpgUploaded', "office.jpgCouldn't uploadTry again"]);
    expect(screen.getByRole('button', { name: 'Remove team.jpg' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has large pictures in a grid, and none in compact rows', () => {
    const resolveStyle = createStyleResolver(['FileUpload/FileUpload.css']);
    const { container, rerender } = render(<FileUpload layout="grid" items={[team]}>Choose</FileUpload>);
    expect(resolveStyle(container.querySelector('.superui-file-upload__preview') as Element, 'inline-size')).toBe('100%');
    rerender(<FileUpload layout="compact" items={[team]}>Choose</FileUpload>);
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('hideZoneWhenFull', () => {
  it('puts the file in place of the zone, and the zone back', async () => {
    render(<Photo />);
    input().focus();
    fireEvent.change(input(), { target: { files: [new File(['a'], 'lake.jpg')] } });
    expect(zone()).toBeNull();
    const remove = screen.getByRole('button', { name: 'Remove lake.jpg' });
    expect(remove).toHaveFocus();
    await userEvent.click(remove);
    expect(zone()).not.toBeNull();
    expect(input()).toHaveFocus();
  });

  it('leaves focus alone for a dropped file', () => {
    render(<Photo />);
    fireEvent.drop(zone() as Element, { dataTransfer: { files: [new File(['a'], 'lake.jpg')], items: [] } });
    expect(zone()).toBeNull();
    expect(document.body).toHaveFocus();
  });

  it('waits for maxFiles with more files', () => {
    render(<Photo multiple maxFiles={2} start={[team]} />);
    fireEvent.change(input(), { target: { files: [new File(['a'], 'lake.jpg')] } });
    expect(zone()).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('never goes away without a limit, or without the prop', () => {
    const { rerender } = render(<Photo multiple start={[team]} />);
    expect(zone()).not.toBeNull();
    rerender(<Photo hideZoneWhenFull={false} />);
    expect(zone()).not.toBeNull();
  });
});
