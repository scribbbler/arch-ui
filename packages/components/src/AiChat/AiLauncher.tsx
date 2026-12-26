import React, { forwardRef } from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { AiLabel } from '../AiMessage';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LAUNCHER_LABELS, type AiLauncherLabels } from './AiChat.labels';
import './AiChat.css';

export interface AiLauncherProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** What people can do, such as "Ask about this order". */
  children: React.ReactNode;
  /** 'button' next to other actions, 'field' for a wide place to start typing. Defaults to 'button'. */
  kind?: 'button' | 'field';
  /** Replaces the built-in words. */
  labels?: Partial<AiLauncherLabels>;
}

/**
 * AiLauncher
 *
 * A way into a conversation with AI. It opens nothing by itself.
 *
 * @example
 * <AiLauncher kind="field" onClick={open}>Ask about orders, invoices or your account</AiLauncher>
 */
const AiLauncher = forwardRef<HTMLButtonElement, AiLauncherProps>(function AiLauncher(
  { children, kind = 'button', labels, className, type = 'button', ...rest },
  ref
) {
  const words = useWords('aiLauncher', DEFAULT_LAUNCHER_LABELS, labels);

  if (kind === 'button') {
    return (
      <Button {...rest} ref={ref} type={type} kind="secondary" className={['superui-ai-launcher', className].filter(Boolean).join(' ')}>
        <span className="superui-ai-launcher__words">
          <AiLabel>{words.ai}</AiLabel> <span>{children}</span>
        </span>
      </Button>
    );
  }
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={['superui-ai-launcher', 'superui-ai-launcher--field', className].filter(Boolean).join(' ')}
    >
      <AiLabel>{words.ai}</AiLabel> <span className="superui-ai-launcher__text">{children}</span>
      <ArrowForwardIcon className="superui-ai-launcher__icon" />
    </button>
  );
});

export { AiLauncher };
export default AiLauncher;
