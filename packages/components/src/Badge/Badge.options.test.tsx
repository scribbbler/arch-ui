import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Badge } from './Badge';

describe('Badge options', () => {
  it('cuts large numbers, and nothing else', () => {
    render(<><Badge max={99}>{120}</Badge><Badge max={99}>{99}</Badge><Badge max={9} content="12" /><Badge max={9}>New 12</Badge></>);
    ['99+', '99', '9+', 'New 12'].forEach((text) => expect(screen.getByText(text)).toBeInTheDocument());
  });

  it('reads words instead of the number', async () => {
    const { container } = render(<Badge max={99} label="120 unread">{120}</Badge>);
    expect(screen.getByText('99+')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('120 unread')).toHaveClass('superui-visually-hidden');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is soft unless you ask for strong', () => {
    render(<><Badge data-testid="a">A</Badge><Badge data-testid="b" emphasis="strong">B</Badge></>);
    expect(screen.getByTestId('a')).toHaveClass('superui-badge--secondary');
    expect(screen.getByTestId('b')).toHaveClass('superui-badge--strong');
    expect(screen.getByTestId('b')).not.toHaveClass('superui-badge--secondary');
  });

  it('moves only when it is placed', () => {
    render(<><Badge data-testid="a" placement="topRight" anchorShape="circle" offset={[-4, 2]}>1</Badge><Badge data-testid="b" anchorShape="circle">1</Badge></>);
    const placed = screen.getByTestId('a');
    expect(placed).toHaveClass('superui-badge--on-circle', 'superui-badge--moved');
    expect(placed.style.getPropertyValue('--superui-badge-offset-x')).toBe('-4px');
    expect(screen.getByTestId('b')).not.toHaveClass('superui-badge--on-circle');
  });
});
