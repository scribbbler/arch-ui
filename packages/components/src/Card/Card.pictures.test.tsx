import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { contrast } from '@superuikit/tokens/color';
import tokens from '@superuikit/tokens/json';
import { Card, CardBody, CardHeader, CardMedia } from './Card';

describe('Card pictures and colors', () => {
  it('puts a picture on top, or beside the text', () => {
    const { rerender } = render(<Card><CardMedia src="/a.jpg" alt="A lake" /><CardBody>Hi</CardBody></Card>);
    expect(screen.getByRole('img', { name: 'A lake' })).toHaveClass('superui-card__picture');
    expect(screen.getByRole('img').parentElement).toHaveClass('superui-card__media--top');
    rerender(<Card><CardMedia src="/a.jpg" alt="A lake" placement="end" focalPoint="30% 20%" /><CardBody>Hi</CardBody></Card>);
    const media = screen.getByRole('img', { name: 'A lake' }).parentElement as HTMLElement;
    expect(media).toHaveClass('superui-card__media--end');
    expect(media.style.getPropertyValue('--superui-card-focal-point')).toBe('30% 20%');
  });

  it('puts the words on a dark layer over a background picture', () => {
    const { container } = render(<Card backgroundImage="/a.jpg" focalPoint="top"><CardHeader>Open house</CardHeader></Card>);
    expect(screen.getByText('Open house').closest('[data-theme="dark"]')).toHaveClass('superui-card__on-photo');
    expect(screen.getByText('Open house').closest('[data-on-photo]')).toHaveClass('superui-card__on-photo');
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('can be read on a white picture', () => {
    type Token = { $value: string; dark?: { hex: string } };
    const all = tokens as unknown as Record<string, Token>;
    const dark = (name: string) => all[name].dark?.hex ?? all[name].$value;
    expect(contrast(dark('color-text-default'), '#ffffff', dark('color-background-overlay'))).toBeGreaterThanOrEqual(4.5);
  });

  it('takes own colors and keeps its padding', () => {
    render(<Card data-testid="c" clickable onClick={() => {}} colors={{ background: '#7a2e1d', text: '#ffffff' }}>Sale</Card>);
    const card = screen.getByRole('button', { name: 'Sale' }).closest('.superui-card') as HTMLElement;
    expect(card).toHaveClass('superui-own-colors');
    expect(card.style.getPropertyValue('--superui-card-padding')).toBe('var(--card-padding)');
  });

  it('passes axe, and renders on a server', async () => {
    const ui = (
      <>
        <Card clickable href="/a"><CardMedia src="/a.jpg" alt="" placement="start" /><CardHeader>Event</CardHeader></Card>
        <Card backgroundImage="/a.jpg"><CardBody>Office</CardBody></Card>
      </>
    );
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('superui-card__background');
  });
});
