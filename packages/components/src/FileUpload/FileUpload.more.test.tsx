import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createEvent, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { FormControl, FormErrorMessage, FormLabel } from '../FormControl';
import { createStyleResolver } from '../test-utils/cascade';
import { fitsAccept, formatSize } from './checkFiles';
import {
  FileUpload,
  useFileUploads,
  type FileUploadItem,
  type FileUploadProps,
  type SendFileOptions,
  type UseFileUploadsOptions,
} from '.';

const file = (name: string, type = 'image/png', size = 10) =>
  new File(['a'.repeat(size)], name, { type });
const zone = () => document.querySelector('.superui-file-upload__zone') as HTMLElement;
const drop = (files: File[], items: unknown[] = []) =>
  fireEvent.drop(zone(), { dataTransfer: { files, items } });
const rows = () => screen.queryAllByRole('listitem').map((row) => row.textContent);
const announced = () =>
  Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);

beforeEach(() => {
  /* jsdom has no addresses for files. */
  URL.createObjectURL = vi.fn(() => 'blob:team');
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => {
  document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
});

describe('checking files', () => {
  it.each([
    ['team.png', 'image/png', 'image/*', true],
    ['team.png', 'image/png', 'image/jpeg, image/png', true],
    ['team.PNG', '', '.png', true],
    ['team.heic', '', 'image/*', true],
    ['bill.pdf', 'application/pdf', 'image/*', false],
    ['bill.pdf', 'application/pdf', '.png,.pdf', true],
    ['note', '', 'image/*', false],
    ['note', '', undefined, true],
    ['imagesque.x', 'imagery/x', 'image/*', false],
  ])('%s (%s) in %s: %s', (name, type, accept, fits) => {
    expect(fitsAccept(file(name, type), accept)).toBe(fits);
  });

  it.each([
    [1, '1\u00a0byte'],
    [900, '900\u00a0bytes'],
    [1024, '1\u00a0KB'],
    [1.5 * 1024 ** 2, '1.5\u00a0MB'],
    [1024 ** 2 - 1, '1\u00a0MB'],
    [3 * 1024 ** 3, '3\u00a0GB'],
  ])('writes %s as %s', (size, text) => {
    expect(formatSize(size)).toBe(text);
  });

  it('writes sizes in the language of the app, in the list and in the messages', () => {
    const size = (bytes: number) => `${(bytes / 1000).toLocaleString('fr')} ko`;
    render(
      <FileUpload
        multiple
        maxSize={2500}
        labels={{ size, fileSizeError: (_, limit) => `Trop lourd : ${limit} maximum.` }}
        items={[{ id: 'a', name: 'bol.png', size: 1500 }]}
      />
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('1,5 ko');
    drop([file('plat.png', 'image/png', 3000)]);
    expect(screen.getByText('Trop lourd : 2,5 ko maximum.')).toBeInTheDocument();
  });

  it('refuses dropped files, says why, and keeps the good ones', () => {
    const onDrop = vi.fn();
    const onReject = vi.fn();
    render(
      <FileUpload
        multiple
        accept="image/*"
        minSize={5}
        maxSize={100}
        validate={(f) => (f.name.includes(' ') ? 'Take the space out of the name.' : undefined)}
        {...{ onDrop, onReject }}
      />
    );
    const good = file('team.png');
    drop([good, file('bill.pdf', 'application/pdf'), file('big.png', 'image/png', 200), file('tiny.png', 'image/png', 1), file('a b.png')]);
    expect(onDrop).toHaveBeenCalledExactlyOnceWith([good]);
    expect(onReject.mock.calls[0][0].map((r: { reason: string }) => r.reason)).toEqual([
      'type', 'too-large', 'too-small', 'custom',
    ]);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent("bill.pdf can't be used here.");
    expect(alert).toHaveTextContent('1 file is smaller than 5 bytes.');
    expect(alert).toHaveTextContent('Take the space out of the name.');
    expect(document.querySelector('input')).toHaveAccessibleDescription(/bill\.pdf/);
    drop([good]);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('takes one file without multiple, and counts the files that are there', () => {
    const onDrop = vi.fn();
    const { rerender } = render(<FileUpload onDrop={onDrop} />);
    const [a, b, c] = [file('a.png'), file('b.png'), file('c.png')];
    drop([a, b]);
    expect(onDrop).toHaveBeenLastCalledWith([a]);
    rerender(<FileUpload multiple maxFiles={3} items={[{ id: '1', name: 'x' }]} onDrop={onDrop} />);
    drop([a, b, c]);
    expect(onDrop).toHaveBeenLastCalledWith([a, b]);
    expect(screen.getByRole('alert')).toHaveTextContent('You can add 3 files. The others were left out.');
  });

  it('breaks a very long word in the area and in the messages', () => {
    render(<FileUpload>Drop</FileUpload>);
    const root = zone().parentElement as HTMLElement;
    expect(createStyleResolver(['FileUpload/FileUpload.css'])(root, 'overflow-wrap')).toBe('anywhere');
  });

  it('refuses a folder', () => {
    const onDrop = vi.fn();
    render(<FileUpload onDrop={onDrop} />);
    drop([file('photos', '')], [{ kind: 'file', webkitGetAsEntry: () => ({ isDirectory: true }) }]);
    expect(onDrop).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent("Folders can't be added.");
  });

  it('stays lit while the file is over something inside the zone', () => {
    render(<FileUpload><b>Drop</b></FileUpload>);
    fireEvent.dragEnter(zone());
    const leave = createEvent.dragLeave(zone());
    Object.defineProperty(leave, 'relatedTarget', { value: screen.getByText('Drop') });
    fireEvent(zone(), leave);
    expect(zone()).toHaveClass('superui-file-upload__zone--dragover');
  });
});

describe('list of files', () => {
  const items: FileUploadItem[] = [
    { id: '1', name: 'team.png', size: 1536, status: 'uploading', progress: 40 },
    { id: '2', name: 'lake.png', status: 'failed', error: 'You went offline.' },
    { id: '3', name: 'plate.pdf', size: 2048 },
    { id: '4', name: 'logo.png', status: 'waiting' },
  ];
  const show = (props: Partial<FileUploadProps> = {}) => (
    <FileUpload multiple items={items} onRemove={vi.fn()} onRetry={vi.fn()} {...props} />
  );

  it('says how each file is doing', () => {
    render(show());
    expect(screen.getByRole('list', { name: 'Files' })).toBeInTheDocument();
    expect(rows()).toEqual([
      'team.pngUploading 40% · 1.5\u00a0KB',
      'lake.pngYou went offline.Try again',
      'plate.pdfUploaded · 2\u00a0KB',
      'logo.pngWaiting',
    ]);
    expect(screen.getByRole('progressbar', { name: 'Uploading team.png' })).toHaveAttribute('aria-valuenow', '40');
  });

  it('has the filled triangle of every other error next to a file that failed', () => {
    render(show());
    const icon = screen.getByText('You went offline.').previousElementSibling;
    const { container } = render(<WarningIcon filled />);
    expect(icon?.innerHTML).toBe(container.querySelector('svg')?.innerHTML);
  });

  it('retries and removes one file', async () => {
    const onRemove = vi.fn();
    const onRetry = vi.fn();
    render(show({ onRemove, onRetry }));
    await userEvent.click(screen.getByRole('button', { name: 'Try again: lake.png' }));
    expect(onRetry).toHaveBeenCalledWith(items[1]);
    await userEvent.click(screen.getByRole('button', { name: 'Remove plate.pdf' }));
    expect(onRemove).toHaveBeenCalledWith(items[2]);
  });

  it('moves the focus to the next file, then to the last, then to the field', async () => {
    function App() {
      const [all, setAll] = React.useState(items.slice(0, 3));
      return <FileUpload multiple items={all} onRemove={({ id }) => setAll(all.filter((i) => i.id !== id))} />;
    }
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove lake.png' }));
    expect(screen.getByRole('button', { name: 'Remove plate.pdf' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Remove team.png' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(document.querySelector('input')).toHaveFocus();
    await waitFor(() => expect(announced()).toContain('team.png removed'));
  });

  it('shows a picture of an image, and gives its memory back', () => {
    const withFile = [{ id: '1', name: 'team.png', file: file('team.png') }];
    const { container, unmount, rerender } = render(show({ items: withFile }));
    expect(container.querySelector('img')).toHaveAttribute('src', 'blob:team');
    fireEvent.error(container.querySelector('img') as Element);
    expect(container.querySelector('img')).not.toBeInTheDocument();
    rerender(show({ items: [{ ...withFile[0], previewUrl: '/team.png' }] }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:team');
    expect(container.querySelector('img')).toHaveAttribute('src', '/team.png');
    rerender(show({ items: withFile, showPreviews: false }));
    expect(container.querySelector('img')).not.toBeInTheDocument();
    unmount();
  });

  it('only lists the files when read-only', () => {
    const { container } = render(show({ readOnly: true }));
    expect(container.querySelector('input')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(rows()).toHaveLength(4);
  });

  it('is wrong with its FormControl, and when it refuses a file', () => {
    const { rerender } = render(<FormControl id="photos" invalid><FormLabel>Photos</FormLabel><FileUpload /></FormControl>);
    const input = () => document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    rerender(<FileUpload accept="image/*" />);
    expect(input()).not.toHaveAttribute('aria-invalid');
    fireEvent.change(input(), { target: { files: [new File(['a'], 'bill.pdf', { type: 'application/pdf' })] } });
    expect(input()).toHaveAttribute('aria-invalid', 'true');
  });

  it('takes its name, message and state from FormControl, and passes axe', async () => {
    const view = (
      <FormControl id="photos" invalid required>
        <FormLabel>Photos</FormLabel>
        {show({ children: 'Drop them here' })}
        <FormErrorMessage>One photo failed.</FormErrorMessage>
      </FormControl>
    );
    const { container } = render(<StrictMode>{view}</StrictMode>);
    const input = container.querySelector('input') as HTMLInputElement;
    expect(input).toHaveAttribute('id', 'photos');
    expect(input).toHaveAccessibleName('Photos Drop them here');
    expect(input).toHaveAccessibleDescription('One photo failed.');
    expect(zone()).toHaveClass('superui-file-upload__zone--error');
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(view)).toContain('team.png');
  });
});

describe('useFileUploads', () => {
  type Task = SendFileOptions & { name: string; done: (v: string) => void; fail: (e: Error) => void };
  let tasks: Task[];
  const send = (sent: File, options: SendFileOptions) =>
    new Promise<string>((done, fail) => tasks.push({ ...options, name: sent.name, done, fail }));

  function App(props: Partial<UseFileUploadsOptions<string>>) {
    const uploads = useFileUploads({ send, ...props });
    return (
      <>
        <FileUpload multiple={!props.replace} {...uploads.field} />
        <output>{uploads.isSettled ? 'settled' : 'busy'} {uploads.items.map((i) => i.result).join()}</output>
      </>
    );
  }
  beforeEach(() => {
    tasks = [];
  });
  const dropAll = async (...names: string[]) => {
    await act(async () => void drop(names.map((name) => file(name))));
  };

  it('sends a few at a time, shows progress and keeps the results', async () => {
    render(<StrictMode><App maxAtOnce={2} /></StrictMode>);
    await dropAll('a.png', 'b.png', 'c.png');
    expect(tasks.map((task) => task.name)).toEqual(['a.png', 'b.png']);
    act(() => tasks[0].onProgress(25));
    expect(rows()[0]).toContain('Uploading 25%');
    expect(rows()[2]).toContain('Waiting');
    await act(async () => tasks[0].done('id-a'));
    expect(rows()[0]).toContain('Uploaded');
    expect(tasks).toHaveLength(3);
    await act(async () => tasks.slice(1).forEach((task) => task.done(task.name)));
    expect(screen.getByRole('status')).toHaveTextContent('settled id-a,b.png,c.png');
    await waitFor(() => expect(announced()).toContain('a.png: Uploaded'));
  });

  it('says what went wrong, and tries again', async () => {
    render(<App getErrorMessage={(error) => (error as Error).message} />);
    await dropAll('a.png');
    await act(async () => tasks[0].fail(new Error('You went offline.')));
    expect(rows()[0]).toContain('You went offline.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again: a.png' }));
    expect(tasks).toHaveLength(2);
    await act(async () => tasks[1].done('ok'));
    expect(rows()[0]).toContain('Uploaded');
  });

  it('counts an error thrown right away', async () => {
    render(<App send={() => { throw new Error('no'); }} />);
    await dropAll('a.png');
    expect(rows()[0]).toContain("Couldn't upload");
  });

  it('stops a file that is removed, and everything when people leave', async () => {
    const { unmount } = render(<App />);
    await dropAll('a.png', 'b.png');
    await userEvent.click(within(screen.getAllByRole('listitem')[0]).getByRole('button'));
    expect(tasks[0].signal.aborted).toBe(true);
    expect(tasks[1].signal.aborted).toBe(false);
    unmount();
    expect(tasks[1].signal.aborted).toBe(true);
  });

  it('puts a new file in the place of the old one', async () => {
    render(<App replace />);
    await dropAll('a.png');
    await dropAll('b.png');
    expect(tasks[0].signal.aborted).toBe(true);
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toContain('b.png');
  });
});
