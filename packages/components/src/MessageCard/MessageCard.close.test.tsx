import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { MessageCard } from './MessageCard';

describe('MessageCard close button', () => {
  it('is only there with onClose', () => {
    render(<MessageCard heading="Your bowl is ready" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('comes last, says which message it closes, and presses nothing else', async () => {
    const onClose = vi.fn();
    const onClick = vi.fn();
    render(<MessageCard clickable heading="Your bowl is ready" buttonLabel="Plan a pickup" onClick={onClick} onClose={onClose} />);
    const [action, close] = screen.getAllByRole('button');
    expect(action).toHaveAccessibleName('Plan a pickup');
    expect(close).toHaveAccessibleName('Close message');
    expect(close).toHaveAccessibleDescription('Your bowl is ready');
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('gets a background of its own only on a picture', () => {
    const { rerender } = render(<MessageCard image="/a.jpg" imagePlacement="end" onClose={() => {}} />);
    const close = () => screen.getByRole('button');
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
