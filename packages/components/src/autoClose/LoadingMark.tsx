import type { CSSProperties } from 'react';
import './LoadingMark.css';

/** The ring at the start of a message, instead of an icon. The words say what is going on. */
export function LoadingMark({ progress }: { progress?: number }) {
  if (progress === undefined) return <span className="superui-loading-mark superui-loading-mark--turning" />;
  const percent = Math.min(100, Math.max(0, progress));
  return (
    <span
      className="superui-loading-mark"
      style={{ '--superui-progress-value': `${percent}%` } as CSSProperties}
    />
  );
}
