import React, { forwardRef, useContext, useId } from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { AiChatFocusContext, moveChatFocus } from '../ai-chat-focus/chatFocus';
import { useWords } from '../Locale/useWords';
import { DEFAULT_SUGGESTIONS_LABELS, type AiSuggestionsLabels } from './AiPrompt.labels';
import '../page-styles/pageStyles.css';
import './AiPrompt.css';

export interface AiSuggestionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  /** The questions, in the words a person would use. */
  items: string[];
  /** Called with the question that people pressed. Usually you send it. */
  onSelect: (question: string) => void;
  /** A few visible words above the questions. */
  label?: string;
  /** 'list' for a start screen, 'inline' for what to ask next. Defaults to 'list'. */
  layout?: 'list' | 'inline';
  /** Replaces the built-in words. */
  labels?: Partial<AiSuggestionsLabels>;
}

/**
 * AiSuggestions
 *
 * Questions people can ask with one press.
 *
 * @example
 * <AiSuggestions items={['How long does a firing take?']} onSelect={ask} />
 */
const AiSuggestions = forwardRef<HTMLDivElement, AiSuggestionsProps>(function AiSuggestions(
  { items, onSelect, label, layout = 'list', labels, className, ...rest },
  ref
) {
  const { suggestions } = useWords('aiSuggestions', DEFAULT_SUGGESTIONS_LABELS, labels);
  const id = useId();
  const chat = useContext(AiChatFocusContext);
  if (items.length === 0) return null;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>, item: string) => {
    onSelect(item);
    /* The questions usually disappear now. */
    moveChatFocus(chat, event);
  };

  return (
    <div
      {...rest}
      ref={ref}
      className={['superui-ai-suggestions', `superui-ai-suggestions--${layout}`, className].filter(Boolean).join(' ')}
    >
      {label && (
        <div id={id} className="superui-ai-suggestions__label">
          {label}
        </div>
      )}
      {/* The role stays in Safari, which drops it from a list without bullets. */}
      <ul
        role="list"
        className="superui-ai-suggestions__list"
        aria-label={label ? undefined : suggestions}
        aria-labelledby={label ? id : undefined}
      >
        {items.map((item) => (
          <li key={item} className="superui-ai-suggestions__item">
            <button type="button" className="superui-ai-suggestions__button" onClick={(event) => handleClick(event, item)}>
              <span dir="auto" className="superui-ai-suggestions__text">
                {item}
              </span>
              {layout === 'list' && <ArrowForwardIcon className="superui-ai-suggestions__icon" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
});

export { AiSuggestions };
export default AiSuggestions;
