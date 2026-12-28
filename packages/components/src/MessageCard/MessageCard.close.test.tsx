import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { MessageCard } from './MessageCard';

describe('MessageCard close button', () => {
  it('is only there with onClose', () => {
    render(<MessageCard heading="Your order is ready" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('comes last, says which message it closes, and presses nothing else', async () => {
    const onClose = vi.fn();
    const onClick = vi.fn();
    render(<MessageCard clickable heading="Your order is ready" buttonLabel="Plan a pickup" onClick={onClick} onClose={onClose} />);
    const [action, close] = screen.getAllByRole('button');
    expect(action).toHaveAccessibleName('Plan a pickup');
    expect(close).toHaveAccessibleName('Close message');
    expect(close).toHaveAccessibleDescription('Your order is ready');
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('gets a background of its own only on a picture', () => {
    const { rerender } = render(<MessageCard image="/a.jpg" imagePlacement="end" onClose={() => {}} />);
    const close = () => screen.getByRole('button');
    expect(close()).toHaveClass('superui-message-card__close--on-image');
    rerender(<MessageCard image="/a.jpg" onClose={() => {}} />);
    expect(close()).toHaveClass('superui-message-card__close--on-image');
    rerender(<MessageCard image="/a.jpg" imagePlacement="start" onClose={() => {}} />);
    expect(close()).not.toHaveClass('superui-message-card__close--on-image');
  });

  it('takes other words, and passes axe', async () => {
    const { container } = render(<MessageCard heading="Fertig" onClose={() => {}} labels={{ close: 'Nachricht schließen' }} />);
    expect(screen.getByRole('button', { name: 'Nachricht schließen' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('MessageCard looks like a card', () => {
  const resolveStyle = createStyleResolver(['MessageCard/MessageCard.css']);

  it('has a background and an edge, unless it has colors of its own', () => {
    const { rerender } = render(<MessageCard heading="Autumn sale" />);
    expect(resolveStyle(screen.getByRole('article'), 'background-color')).toBe('var(--message-card-bg)');
    rerender(<MessageCard heading="Autumn sale" colors={{ background: '#7a2e1d', text: '#fff4ec' }} />);
    expect(resolveStyle(screen.getByRole('article'), 'background-color')).not.toBe('var(--message-card-bg)');
  });

  it('lets the picture go on top when there is no room for two columns', () => {
    render(<MessageCard image="/a.jpg" heading="Autumn sale" />);
    expect(resolveStyle(screen.getByRole('article'), 'flex-wrap')).toBe('wrap');
  });
});
