import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { DraftIcon } from '@superuikit/icons/DraftIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { useAnnouncer } from '../announcer';
import { Button } from '../Button';
import { ProgressBar } from '../ProgressBar';
import type { FileUploadLabels } from './FileUpload.labels';
import '../page-styles/pageStyles.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type FileUploadStatus = 'waiting' | 'uploading' | 'done' | 'failed';

export type FileUploadLayout = 'list' | 'compact' | 'grid';

export interface FileUploadItem {
  /** Must be unique. Two files can have the same name. */
  id: string;
  name: string;
  /** Size in bytes. */
  size?: number;
  /** Defaults to 'done'. */
  status?: FileUploadStatus;
  /** From 0 to 100. Without it, the bar only shows that something happens. */
  progress?: number;
  /** What went wrong, for a failed file. */
  error?: string;
  /** The file, for a picture of an image that is still on this device. */
  file?: File;
  /** Address of a small picture. */
  previewUrl?: string;
}

/* ─── Picture ────────────────────────────────────────────────────────────────── */

function Preview({ item, isShown }: { item: FileUploadItem; isShown: boolean }) {
  const { file, previewUrl } = item;
  const [localUrl, setLocalUrl] = useState<string>();
  const [brokenUrl, setBrokenUrl] = useState<string>();
  const hasLocal = isShown && !previewUrl && Boolean(file?.type.startsWith('image/'));

  useEffect(() => {
    if (!hasLocal || !file) return undefined;
    const url = URL.createObjectURL(file);
    setLocalUrl(url);
    /* The browser keeps the file in memory until this. */
    return () => {
      URL.revokeObjectURL(url);
      setLocalUrl(undefined);
    };
  }, [file, hasLocal]);

  const url = isShown ? (previewUrl ?? localUrl) : undefined;
  return (
    <span className="superui-file-upload__preview" aria-hidden="true">
      {url && url !== brokenUrl ? (
        <img
          className="superui-file-upload__preview-img"
          src={url}
          alt=""
          onError={() => setBrokenUrl(url)}
        />
      ) : (
        <DraftIcon />
      )}
    </span>
  );
}

/* ─── List ───────────────────────────────────────────────────────────────────── */

export interface FileListProps {
  items: FileUploadItem[];
  onRemove?: (item: FileUploadItem) => void;
  onRetry?: (item: FileUploadItem) => void;
  showPreviews: boolean;
  layout: FileUploadLayout;
  /** The files stand where the zone was. */
  isInPlace: boolean;
  isDisabled: boolean;
  labels: FileUploadLabels;
  /** Gets the focus after the last file is removed. */
  inputRef: RefObject<HTMLInputElement | null>;
}

export function FileList({
  items,
  onRemove,
  onRetry,
  showPreviews,
  layout,
  isInPlace,
  isDisabled,
  labels,
  inputRef,
}: FileListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const announce = useAnnouncer();

  /* ── Say what changed ────────────────────────────────────────────────── */

  const before = useRef(items);
  useEffect(() => {
    const old = new Map(before.current.map((item) => [item.id, item]));
    before.current = items;
    const added = items.filter((item) => !old.has(item.id));
    if (added.length) announce(labels.added(added.length));
    items.forEach((item) => {
      const previous = old.get(item.id);
      if (!previous || previous.status === item.status) return;
      if (item.status === 'done') announce(`${item.name}: ${labels.done}`);
      if (item.status === 'failed') announce(`${item.name}: ${item.error ?? labels.failed}`);
    });
  });

  /* ── Keep the focus near a removed file ──────────────────────────────── */

  const removed = useRef<{ id: string; index: number } | null>(null);
  useEffect(() => {
    const gone = removed.current;
    if (!gone || items.some((item) => item.id === gone.id)) return;
    removed.current = null;
    /* The app moved it somewhere else, such as into a dialog. */
    if (document.activeElement && document.activeElement !== document.body) return;
    const buttons = listRef.current?.querySelectorAll<HTMLElement>('.superui-file-upload__remove');
    const next = buttons?.[Math.min(gone.index, buttons.length - 1)];
    (next ?? inputRef.current)?.focus();
  });

  if (items.length === 0) return null;

  return (
    <ul
      ref={listRef}
      className={[
        'superui-file-upload__list',
        `superui-file-upload__list--${layout}`,
        isInPlace && 'superui-file-upload__list--in-place',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={labels.files}
    >
      {items.map((item, index) => {
        const status = item.status ?? 'done';
        const isUploading = status === 'uploading';
        const hasProgress = item.progress !== undefined;
        const words = {
          waiting: labels.waiting,
          uploading: hasProgress
            ? `${labels.uploading} ${Math.round(item.progress ?? 0)}%`
            : labels.uploading,
          done: labels.done,
          failed: item.error ?? labels.failed,
        }[status];
        return (
          <li key={item.id} className={`superui-file-upload__item superui-file-upload__item--${status}`}>
            <Preview item={item} isShown={showPreviews && layout !== 'compact'} />
            <div className="superui-file-upload__item-text">
              <span className="superui-file-upload__item-name">{item.name}</span>
              <div className="superui-file-upload__item-row">
                <span className="superui-file-upload__item-status">
                  {status === 'done' && <CheckCircleIcon filled />}
                  {status === 'failed' && <WarningIcon filled />}
                  <span>
                    {words}
                    {item.size !== undefined && status !== 'failed' && ` · ${labels.size(item.size)}`}
                  </span>
                </span>
                {status === 'failed' && onRetry && (
                  <Button
                    kind="tertiary"
                    size="compact"
                    disabled={isDisabled}
                    aria-label={labels.retryFile(item.name)}
                    onClick={() => onRetry(item)}
                  >
                    {labels.retry}
                  </Button>
                )}
              </div>
              {isUploading && (
                <ProgressBar
                  size="sm"
                  label={`${labels.uploading} ${item.name}`}
                  indeterminate={!hasProgress}
                  value={item.progress}
                />
              )}
            </div>
            {onRemove && (
              <Button
                /* On top of a picture it needs a background. */
                kind={layout === 'grid' ? 'secondary' : 'tertiary'}
                size="compact"
                shape="square"
                className="superui-file-upload__remove"
                disabled={isDisabled}
                aria-label={labels.remove(item.name)}
                onClick={() => {
                  removed.current = { id: item.id, index };
                  announce(labels.removed(item.name));
                  onRemove(item);
                }}
              >
                <CloseIcon />
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
