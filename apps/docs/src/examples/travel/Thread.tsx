import React, { useEffect, useRef, useState } from 'react';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { SendIcon } from '@superuikit/icons/SendIcon';
import { Button } from '../../../../../packages/components/src/Button';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { VisuallyHidden } from '../../../../../packages/components/src/VisuallyHidden';
import type { Message } from './useThread';
import './Thread.css';

export interface ThreadProps {
  /** The other person. */
  name: string;
  messages: Message[];
  isTyping: boolean;
  onSend: (text: string) => void;
  onRetry: (id: number) => void;
}

/** Messages between two people. AiMessage is only for an assistant, so the bubbles are our own. */
export function Thread({ name, messages, isTyping, onSend, onRetry }: ThreadProps) {
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  /* After the page has moved to its top for a new screen. */
  useEffect(() => {
    const frame = requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: 'nearest' }));
    return () => cancelAnimationFrame(frame);
  }, [messages.length, isTyping]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <div className="travel-thread">
      <div className="travel-thread__messages" role="log" aria-label={`Messages with ${name}`} tabIndex={0}>
        {messages.map((message) => (
          <div key={message.id} className={`travel-message ${message.from ? '' : 'travel-message--own'}`}>
            <VisuallyHidden>{message.from ?? 'You'}</VisuallyHidden>
            <div className="travel-message__text">
              <Paragraph as="span" color={message.from ? undefined : 'color-accent-fill-text'}>
                {message.text}
              </Paragraph>
            </div>
            {message.state === 'failed' ? (
              <Inline gap="spacing-component-xs">
                <Icon size="sm" color="color-text-danger">
                  <ErrorIcon filled />
                </Icon>
                <Paragraph as="span" size="small" color="color-text-danger">
                  Not sent
                </Paragraph>
                <Button kind="tertiary" size="micro" onClick={() => onRetry(message.id)}>
                  Try again
                </Button>
              </Inline>
            ) : (
              <Paragraph as="span" size="xsmall" color="color-text-subtle">
                {message.state === 'sending' ? 'Sending' : message.time}
              </Paragraph>
            )}
          </div>
        ))}
        {isTyping && (
          <Paragraph size="small" color="color-text-subtle">
            {name} is typing
          </Paragraph>
        )}
        <div ref={endRef} className="travel-thread__end" />
      </div>
      <form className="travel-thread__form" onSubmit={handleSubmit}>
        <Input aria-label={`Message to ${name}`} placeholder="Message" value={text} onChange={(event) => setText(event.target.value)} autoComplete="off" />
        <Button type="submit" aria-label="Send" startEnhancer={<SendIcon />} />
      </form>
    </div>
  );
}
