import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { useFormReset } from '../field/useFormReset';
import { useField } from '../field/useField';
import { useWords } from '../Locale/useWords';
import { checkFiles, type FileRejection } from './checkFiles';
import { FileList, type FileUploadItem, type FileUploadLayout } from './FileList';
import { DEFAULT_LABELS, type FileUploadLabels } from './FileUpload.labels';
import './FileUpload.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export interface FileUploadProps {
  /**
   * Comma-separated list of accepted MIME types or file extensions.
   * Dropped files that don't fit are refused.
   * Example: "image/*,.pdf"
   */
  accept?: string;
  /** Allows selecting multiple files at once. */
  multiple?: boolean;
  /** Maximum individual file size in bytes. Files exceeding this trigger the error state. */
  maxSize?: number;
  /** Minimum individual file size in bytes. 1 keeps empty files out. */
  minSize?: number;
  /** How many files fit in all, together with `items`. Only with `multiple`. */
  maxFiles?: number;
  /** Your own check. Return the message to show, or nothing when the file is fine. */
  validate?: (file: File) => string | undefined;
  /** Disables the drop zone and prevents file selection. Also inherited from FormControl. */
  disabled?: boolean;
  /** Shows the files without a way to change them. Also inherited from FormControl. */
  readOnly?: boolean;
  /**
   * Callback fired when files are selected (via dialog or drag-and-drop)
   * and pass validation.
   */
  onDrop?: (files: File[]) => void;
  /** Called with the files that were refused, and why. */
  onReject?: (rejections: FileRejection[]) => void;
  /** The files to list below the zone. Your app keeps them. useFileUploads can do that. */
  items?: FileUploadItem[];
  /** Adds a button to each file that removes it. */
  onRemove?: (item: FileUploadItem) => void;
  /** Adds a button to each failed file that sends it again. */
  onRetry?: (item: FileUploadItem) => void;
  /** Shows a small picture of each image. Defaults to true. */
  showPreviews?: boolean;
  /**
   * How the files look: 'list', 'compact' rows for many files, or a 'grid' of large pictures.
   * Defaults to 'list'.
   */
  layout?: FileUploadLayout;
  /**
   * Shows the file in place of the zone, until people remove it. With `multiple`, the zone goes
   * away at `maxFiles`. Give `onRemove` too, or people can't choose another file.
   */
  hideZoneWhenFull?: boolean;
  /** Id of the input. Inherited from FormControl. */
  id?: string;
  /** Names the input, together with the text in the zone. */
  'aria-label'?: string;
  /** Id of a text that explains the input. Inherited from FormControl. */
  'aria-describedby'?: string;
  /** Additional CSS class names applied to the root wrapper div. */
  className?: string;
  /** Your own words, for example in another language. */
  labels?: Partial<FileUploadLabels>;
  /** Text to display for upload progress (e.g. "Uploading 3 of 5 files…"). */
  progressMessage?: string;
  /** Content rendered inside the drop zone (instructions, icon, etc.). */
  children?: React.ReactNode;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * FileUpload
 *
 * A file upload drop zone with drag-and-drop support. A visually styled
 * <label> wraps a hidden <input type="file">. Clicking the zone opens the
 * native file dialog; files may also be dragged onto the zone.
 *
 * Chosen and dropped files are checked in the same way. Refused files trigger the error
 * state and an error message is announced via role="alert". The app sends the files, and
 * passes them back as `items` to show how it goes.
 *
 * @example
 * <FileUpload
 *   accept="image/*"
 *   multiple
 *   maxSize={5 * 1024 * 1024}
 *   onDrop={(files) => console.log(files)}
 * >
 *   <p>Drag and drop images here or <strong>browse</strong></p>
 *   <p>PNG, JPG up to 5 MB</p>
 * </FileUpload>
 */
const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  {
    accept,
    multiple = false,
    maxSize,
    minSize,
    maxFiles,
    validate,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    onDrop,
    onReject,
    items,
    onRemove,
    onRetry,
    showPreviews = true,
    layout = 'list',
    hideZoneWhenFull = false,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
    labels,
    progressMessage,
    className,
    children,
  },
  ref
) {
  const mergedLabels = useWords('fileupload', DEFAULT_LABELS, labels);
  const { id, disabled, readOnly, required, invalid, describedBy } = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
  });
  const ownId = useId();
  const inputId = id ?? ownId;
  const errorId = `${ownId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useFormReset(inputRef, () => setErrors([]));

  const most = multiple ? (maxFiles ?? Infinity) : 1;
  const hidesZone = hideZoneWhenFull && (items?.length ?? 0) >= most;
  /* The file that takes the place of the zone also takes its focus. */
  const rootRef = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  useEffect(() => {
    if (hidesZone && hadFocus.current && document.activeElement === document.body) {
      rootRef.current?.querySelector<HTMLElement>('.superui-file-upload__remove')?.focus();
    }
    hadFocus.current = false;
  }, [hidesZone]);

  /* ── Checking ────────────────────────────────────────────────────────────── */

  function takeFiles(files: File[], folders?: Set<File>) {
    if (files.length === 0) return;
    hadFocus.current = document.activeElement === inputRef.current;
    /* A single new file can take the place of the old one. */
    const room = multiple ? most - (items?.length ?? 0) : 1;
    const { valid, rejections, messages } = checkFiles(
      files,
      { accept, minSize, maxSize, room, maxFiles: most, folders, validate },
      mergedLabels
    );
    setErrors(messages);
    if (rejections.length > 0) onReject?.(rejections);
    if (valid.length > 0) onDrop?.(valid);
  }

  /* ── Input change (file dialog) ──────────────────────────────────────────── */

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    takeFiles(Array.from(e.target.files ?? []));
    /* Reset so the same file can be re-selected after rejection */
    e.target.value = '';
  }

  /* ── Drag events ─────────────────────────────────────────────────────────── */

  function handleDragEnter(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  }

  function handleDragOver(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    e.stopPropagation();
    /* Still over the zone, on something inside it. */
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragOver(false);
  }

  function handleDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files ?? []);
    /* The browser gives a folder as an empty file. */
    const folders = new Set(
      Array.from(e.dataTransfer.items ?? [])
        .filter((item) => item.kind === 'file')
        .flatMap((item, index) =>
          item.webkitGetAsEntry?.()?.isDirectory && files[index] ? [files[index]] : []
        )
    );
    takeFiles(files, folders);
  }

  /* ── Classes ─────────────────────────────────────────────────────────────── */

  const hasError = errors.length > 0 || invalid;

  const wrapperClasses = ['superui-file-upload', className]
    .filter(Boolean)
    .join(' ');

  const zoneClasses = [
    'superui-file-upload__zone',
    isDragOver ? 'superui-file-upload__zone--dragover' : '',
    hasError ? 'superui-file-upload__zone--error' : '',
    disabled ? 'superui-file-upload__zone--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={rootRef} className={wrapperClasses}>
      {!readOnly && !hidesZone && (
        <>
          {/*
            The hidden input must come BEFORE the label in DOM order so the
            :focus-visible sibling selector in CSS can reach the label/zone.
          */}
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            required={required && !items?.length}
            aria-disabled={disabled ? true : undefined}
            aria-label={ariaLabel}
            aria-invalid={hasError || undefined}
            aria-describedby={
              [errors.length > 0 && errorId, describedBy].filter(Boolean).join(' ') || undefined
            }
            onChange={handleInputChange}
            className="superui-file-upload__input"
            tabIndex={disabled ? -1 : 0}
          />
          <label
            htmlFor={inputId}
            className={zoneClasses}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {children}
            {progressMessage && (
              <span className="superui-file-upload__progress" role="status" aria-live="polite">
                {progressMessage}
              </span>
            )}
          </label>
        </>
      )}
      {errors.length > 0 && !readOnly && (
        <div id={errorId} role="alert" aria-live="polite" className="superui-file-upload__error">
          <WarningIcon filled className="superui-file-upload__error-icon" />
          <span>
            {errors.map((message) => (
              <span key={message} className="superui-file-upload__error-line">
                {message}
              </span>
            ))}
          </span>
        </div>
      )}
      {items && (
        <FileList
          items={items}
          onRemove={readOnly ? undefined : onRemove}
          onRetry={readOnly ? undefined : onRetry}
          showPreviews={showPreviews}
          layout={layout}
          isInPlace={hidesZone && !readOnly}
          isDisabled={disabled}
          labels={mergedLabels}
          inputRef={inputRef}
        />
      )}
    </div>
  );
});

export { FileUpload };
export type { FileUploadLabels } from './FileUpload.labels';
export { DEFAULT_LABELS as DEFAULT_FILE_UPLOAD_LABELS } from './FileUpload.labels';
export default FileUpload;
