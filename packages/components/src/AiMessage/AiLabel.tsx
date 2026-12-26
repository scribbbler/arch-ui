import React, { forwardRef } from 'react';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS } from './AiMessage.labels';
import './AiMessage.css';

export interface AiLabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Another word, such as a translation. Defaults to 'AI'. */
  children?: React.ReactNode;
}

/**
 * AiLabel
 *
 * Says in words that AI made something. Put it next to the thing it is about.
 *
 * @example
 * <p><AiLabel /> Suggested title: Wheel throwing for beginners</p>
 */
const AiLabel = forwardRef<HTMLSpanElement, AiLabelProps>(function AiLabel(
  { children, className, ...rest },
  ref
) {
  const { ai } = useWords('aiMessage', DEFAULT_LABELS);
  return (
    <span {...rest} ref={ref} className={['superui-ai-label', className].filter(Boolean).join(' ')}>
      {children === undefined ? ai : children}
    </span>
  );
});

export { AiLabel };
export default AiLabel;
