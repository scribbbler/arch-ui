import { useCallback, useEffect, useRef, useState } from 'react';
import type { FileUploadItem } from './FileList';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SendFileOptions {
  /** Call it with a number from 0 to 100. */
  onProgress: (progress: number) => void;
  /** Stops the request when the file is removed. Pass it to fetch. */
  signal: AbortSignal;
}

export interface UseFileUploadsOptions<Result> {
  /** Sends one file. The upload is done when the promise is. */
  send: (file: File, options: SendFileOptions) => Promise<Result>;
  /** How many files are sent at the same time. Defaults to 3. */
  maxAtOnce?: number;
  /** A new file takes the place of the old one. For a FileUpload without `multiple`. */
  replace?: boolean;
  /** Turns an error into words that people understand. */
  getErrorMessage?: (error: unknown, file: File) => string | undefined;
}

export interface SentFile<Result> extends FileUploadItem {
  file: File;
  status: NonNullable<FileUploadItem['status']>;
  /** What `send` returned. */
  result?: Result;
}

/* ─── Hook ───────────────────────────────────────────────────────────────────── */

let lastId = 0;

/**
 * Keeps the list of files for FileUpload, and sends them with your own function.
 *
 * @example
 * const uploads = useFileUploads({ send: (file, { signal }) => sendToServer(file, signal) });
 * <FileUpload multiple {...uploads.field} />
 */
export function useFileUploads<Result = unknown>(options: UseFileUploadsOptions<Result>) {
  const { maxAtOnce = 3 } = options;
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const [items, setItems] = useState<SentFile<Result>[]>([]);
  const running = useRef(new Map<string, AbortController>());

  const change = useCallback((id: string, next: Partial<SentFile<Result>>) => {
    setItems((all) => all.map((item) => (item.id === id ? { ...item, ...next } : item)));
  }, []);

  /* Starts the next files when there is room. */
  useEffect(() => {
    const free = Math.max(maxAtOnce, 1) - running.current.size;
    items
      .filter((item) => item.status === 'waiting' && !running.current.has(item.id))
      .slice(0, Math.max(free, 0))
      .forEach(({ id, file }) => {
        const controller = new AbortController();
        const { signal } = controller;
        running.current.set(id, controller);
        change(id, { status: 'uploading', progress: undefined, error: undefined });
        const finish = (next: Partial<SentFile<Result>>) => {
          if (signal.aborted) return;
          running.current.delete(id);
          change(id, next);
        };
        const onProgress = (progress: number) => {
          if (!signal.aborted) change(id, { progress });
        };
        /* In a promise, so an error thrown right away counts too. */
        Promise.resolve()
          .then(() => latest.current.send(file, { onProgress, signal }))
          .then(
            (result) => finish({ status: 'done', result }),
            (error: unknown) =>
              finish({ status: 'failed', error: latest.current.getErrorMessage?.(error, file) })
          );
      });
  }, [items, maxAtOnce, change]);

  /* Stops everything when people leave the page. */
  useEffect(() => {
    const all = running.current;
    return () => {
      all.forEach((controller) => controller.abort());
      all.clear();
    };
  }, []);

  const add = useCallback((files: File[]) => {
    const added = files.map((file) => ({
      id: `upload-${++lastId}`,
      name: file.name,
      size: file.size,
      status: 'waiting' as const,
      file,
    }));
    if (latest.current.replace) {
      running.current.forEach((controller) => controller.abort());
      running.current.clear();
      setItems(added.slice(-1));
    } else {
      setItems((all) => [...all, ...added]);
    }
  }, []);

  const remove = useCallback(({ id }: { id: string }) => {
    running.current.get(id)?.abort();
    running.current.delete(id);
    setItems((all) => all.filter((item) => item.id !== id));
  }, []);

  const retry = useCallback(
    ({ id }: { id: string }) => change(id, { status: 'waiting', error: undefined }),
    [change]
  );

  return {
    items,
    /** Nothing is waiting or on its way. Files can have failed. */
    isSettled: items.every((item) => item.status === 'done' || item.status === 'failed'),
    add,
    remove,
    retry,
    /** Spread it on a FileUpload. */
    field: { items, onDrop: add, onRemove: remove, onRetry: retry },
  };
}
