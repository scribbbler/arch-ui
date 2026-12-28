import type { FileUploadLabels } from './FileUpload.labels';

export type FileRejectionReason =
  | 'type'
  | 'too-large'
  | 'too-small'
  | 'too-many'
  | 'folder'
  | 'custom';

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
  /** The words that people see. */
  message: string;
}

/** Kinds that some systems don't tell the browser about. */
const KNOWN_TYPES: Record<string, string> = {
  avif: 'image/avif',
  csv: 'text/csv',
  heic: 'image/heic',
  heif: 'image/heif',
  md: 'text/markdown',
  mkv: 'video/x-matroska',
  webp: 'image/webp',
};

/** The browser only looks at `accept` in its own dialog. People can drop anything. */
export function fitsAccept(file: File, accept?: string): boolean {
  const wanted = (accept ?? '')
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (wanted.length === 0) return true;
  const name = file.name.toLowerCase();
  const types = [file.type.toLowerCase(), KNOWN_TYPES[name.split('.').pop() ?? '']];
  return wanted.some((part) => {
    if (part === '*' || part === '*/*') return true;
    if (part.startsWith('.')) return name.endsWith(part);
    if (part.endsWith('/*')) return types.some((type) => type?.startsWith(part.slice(0, -1)));
    return types.includes(part);
  });
}

/** Such as "850 KB" or "1.5 MB". The space never breaks, so the unit stays with its number. */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes === 1 ? '1\u00a0byte' : `${bytes}\u00a0bytes`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unit = -1;
  do {
    size /= 1024;
    unit += 1;
  } while (size >= 1023.95 && unit < units.length - 1);
  return `${Number(size.toFixed(1))}\u00a0${units[unit]}`;
}

export interface FileLimits {
  accept?: string;
  minSize?: number;
  maxSize?: number;
  /** How many more files fit. */
  room: number;
  /** How many fit in all, for the message. */
  maxFiles: number;
  /** Files that are folders. */
  folders?: Set<File>;
  validate?: (file: File) => string | undefined;
}

/** Sorts files into good ones and refused ones, and writes one message for each problem. */
export function checkFiles(files: File[], limits: FileLimits, labels: FileUploadLabels) {
  const { accept, minSize, maxSize, room, maxFiles, folders, validate } = limits;
  const valid: File[] = [];
  const refused: { file: File; reason: FileRejectionReason; message?: string }[] = [];

  files.forEach((file) => {
    const refuse = (reason: FileRejectionReason, message?: string) =>
      refused.push({ file, reason, message });
    if (folders?.has(file)) return refuse('folder');
    if (!fitsAccept(file, accept)) return refuse('type');
    if (maxSize && file.size > maxSize) return refuse('too-large');
    if (minSize && file.size < minSize) return refuse('too-small');
    const message = validate?.(file);
    if (message) return refuse('custom', message);
    if (valid.length >= room) return refuse('too-many');
    return valid.push(file);
  });

  const namesOf = (reason: FileRejectionReason) =>
    refused.filter((item) => item.reason === reason).map((item) => item.file.name);

  const messageFor = (reason: FileRejectionReason): string => {
    const names = namesOf(reason);
    switch (reason) {
      case 'type':
        return labels.typeError(names);
      case 'too-large':
        return labels.fileSizeError(names.length, labels.size(maxSize ?? 0));
      case 'too-small':
        return labels.tooSmallError(names.length, labels.size(minSize ?? 0));
      case 'too-many':
        return labels.tooManyError(maxFiles);
      default:
        return labels.folderError;
    }
  };

  const rejections: FileRejection[] = refused.map((item) => ({
    ...item,
    message: item.message ?? messageFor(item.reason),
  }));
  return { valid, rejections, messages: Array.from(new Set(rejections.map((item) => item.message))) };
}
