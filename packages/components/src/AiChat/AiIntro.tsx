import React, { forwardRef, useContext, useId } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { AiLabel } from '../AiMessage';
import { AiChatFocusContext, moveChatFocus } from '../ai-chat-focus/chatFocus';
import { Button } from '../Button';
import { Heading } from '../Heading';
import { useWords } from '../Locale/useWords';
import { DEFAULT_INTRO_LABELS, type AiIntroLabels } from './AiChat.labels';
import '../page-styles/pageStyles.css';
import './AiChat.css';

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface AiIntroProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** A short welcome. */
  title: React.ReactNode;
  /** What it can do. */
  can: string[];
  /** What it cannot do. */
  cannot: string[];
  /** What happens with people's words, or a link to more. */
  children?: React.ReactNode;
  /** Shows a Got it button. Hide the introduction when it is called, and remember that. */
  onDone?: () => void;
  /** The heading level of the title. The two lists are one level lower. Defaults to 3. */
  level?: HeadingLevel;
  /** Replaces the built-in words. */
  labels?: Partial<AiIntroLabels>;
}

/**
 * AiIntro
 *
 * Tells people the first time what AI can and cannot do here.
 *
 * @example
 * <AiIntro
 *   title="Meet the help assistant"
 *   can={['Find an order or an invoice']}
 *   cannot={['Book or cancel for you']}
 *   onDone={rememberIntro}
 * />
 */
const AiIntro = forwardRef<HTMLElement, AiIntroProps>(function AiIntro(
  { title, can, cannot, children, onDone, level = 3, labels, className, ...rest },
  ref
) {
  const words = useWords('aiIntro', DEFAULT_INTRO_LABELS, labels);
  const id = useId();
  const chat = useContext(AiChatFocusContext);
  const listLevel = Math.min(level + 1, 6) as HeadingLevel;

  const lists = [
    { heading: words.can, items: can, Icon: CheckIcon },
    { heading: words.cannot, items: cannot, Icon: CloseIcon },
  ];

  return (
    <section
      aria-labelledby={id}
      {...rest}
      ref={ref}
      className={['superui-ai-intro', className].filter(Boolean).join(' ')}
    >
      <div className="superui-ai-intro__title">
        <AiLabel>{words.ai}</AiLabel>
        <Heading level={level} size="xsmall" {...{ id }}>
          {title}
        </Heading>
      </div>
      <div className="superui-ai-intro__lists">
        {lists.map(({ heading, items, Icon }) =>
          items.length === 0 ? null : (
            <div key={heading} className="superui-ai-intro__list">
              <Heading level={listLevel} className="superui-ai-intro__heading">
                {heading}
              </Heading>
              <ul role="list" className="superui-ai-intro__items">
                {items.map((item) => (
                  <li key={item} className="superui-ai-intro__item">
                    <Icon className="superui-ai-intro__icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        )}
      </div>
      {children && <div className="superui-ai-intro__more">{children}</div>}
      {onDone && (
        <Button
          size="compact"
          className="superui-ai-intro__done"
          onClick={(event: React.MouseEvent) => {
            onDone();
            moveChatFocus(chat, event);
          }}
        >
          {words.done}
        </Button>
      )}
    </section>
  );
});

export { AiIntro };
export default AiIntro;
