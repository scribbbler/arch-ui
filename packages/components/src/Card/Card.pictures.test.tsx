import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { contrast } from '@superuikit/tokens/color';
import tokens from '@superuikit/tokens/json';
import { Card, CardBody, CardHeader, CardMedia } from './Card';

describe('Card pictures and colors', () => {
  it('puts a picture on top, or beside the text', () => {
    const { rerender } = render(<Card><CardMedia src="/a.jpg" alt="A bowl" /><CardBody>Hi</CardBody></Card>);
    expect(screen.getByRole('img', { name: 'A bowl' })).toHaveClass('superui-card__media--top');
    rerender(<Card><CardMedia src="/a.jpg" alt="A bowl" placement="end" focalPoint="30% 20%" /><CardBody>Hi</CardBody></Card>);
    const img = screen.getByRole('img', { name: 'A bowl' });
    expect(img).toHaveClass('superui-card__media--end');
    expect(img.style.getPropertyValue('--superui-card-focal-point')).toBe('30% 20%');
  });

  it('puts the words on a dark layer over a background picture', () => {
    const { container } = render(<Card backgroundImage="/a.jpg" focalPoint="top"><CardHeader>Open studio</CardHeader></Card>);
    expect(screen.getByText('Open studio').closest('[data-theme="dark"]')).toHaveClass('superui-card__on-photo');
    expect(screen.getByText('Open studio').closest('[data-on-photo]')).toHaveClass('superui-card__on-photo');
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('can be read on a white picture', () => {
    type Token = { $value: string; dark?: { hex: string } };
    const all = tokens as unknown as Record<string, Token>;
    const dark = (name: string) => all[name].dark?.hex ?? all[name].$value;
    expect(contrast(dark('color-text-default'), '#ffffff', dark('color-background-overlay'))).toBeGreaterThanOrEqual(4.5);
  });

  it('takes own colors and keeps its padding', () => {
    render(<Card data-testid="c" clickable onClick={() => {}} colors={{ background: '#7a2e1d', text: '#ffffff' }}>Clay</Card>);
    const card = screen.getByRole('button', { name: 'Clay' });
    expect(card).toHaveClass('superui-own-colors--pressable');
    expect(card.style.getPropertyValue('--superui-card-padding')).toBe('var(--card-padding)');
  });

  it('passes axe, and renders on a server', async () => {
    const ui = (
      <>
        <Card clickable href="/a"><CardMedia src="/a.jpg" alt="" placement="start" /><CardHeader>Class</CardHeader></Card>
        <Card backgroundImage="/a.jpg"><CardBody>Studio</CardBody></Card>
      </>
    );
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('superui-card__background');
  });
});
