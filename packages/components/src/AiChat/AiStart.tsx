import React, { forwardRef } from 'react';
import { AiLabel } from '../AiMessage';
import { AiSuggestions } from '../AiPrompt';
import { EmptyState } from '../EmptyState';
import { useWords } from '../Locale/useWords';
import { DEFAULT_START_LABELS, type AiStartLabels } from './AiChat.labels';
import './AiChat.css';

export interface AiStartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'onSelect'> {
  /** What people can do here, such as "Ask the help assistant". */
  title: React.ReactNode;
  /** One or two sentences more. */
  description?: React.ReactNode;
  /** Questions to start with. */
  suggestions?: string[];
  /** Called with the question that people pressed. */
  onSelect?: (question: string) => void;
  /** The heading level in the page outline. Defaults to 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Anything else, such as AiIntro. Shows above the questions. */
  children?: React.ReactNode;
  /** Replaces the built-in words. */
  labels?: Partial<AiStartLabels>;
}

/**
 * AiStart
 *
 * The start screen of a conversation with AI.
 *
 * @example
 * <AiStart title="Ask the help assistant" suggestions={['How long does delivery take?']} onSelect={ask} />
 */
const AiStart = forwardRef<HTMLDivElement, AiStartProps>(function AiStart(
  { title, description, suggestions = [], onSelect, level = 2, children, labels, className, ...rest },
  ref
) {
  const words = useWords('aiStart', DEFAULT_START_LABELS, labels);
  return (
    <div {...rest} ref={ref} className={['superui-ai-start', className].filter(Boolean).join(' ')}>
      <AiLabel className="superui-ai-start__label">{words.ai}</AiLabel>
      <EmptyState
        icon={null}
        level={level}
        title={title}
        description={description}
        className="superui-ai-start__words"
      />
      {children}
      {suggestions.length > 0 && (
        <AiSuggestions
          items={suggestions}
          onSelect={(question) => onSelect?.(question)}
          labels={{ suggestions: words.suggestions }}
          className="superui-ai-start__suggestions"
        />
      )}
    </div>
  );
});

export { AiStart };
export default AiStart;
