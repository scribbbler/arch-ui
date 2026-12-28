import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { FormControl, Toggle } from '..';

const resolve = createStyleResolver(['Toggle/Toggle.css']);
const get = (selector: string) => document.querySelector(selector) as HTMLElement;

describe('Toggle', () => {
  it('puts the label first, and fills a row', () => {
    render(<Toggle labelPlacement="start" fullWidth>Reminders</Toggle>);
    const wrapper = get('.superui-toggle');
    expect(resolve(wrapper, 'flex-direction')).toBe('row-reverse');
    expect(resolve(wrapper, 'display')).toBe('flex');
    expect(resolve(get('.superui-toggle__label'), 'flex')).toMatch(/^1/);
    expect(screen.getByRole('switch', { name: 'Reminders' })).toBeInTheDocument();
  });

  it('shows the icon of its state, and none of it is read aloud', () => {
    const { rerender } = render(<Toggle checked onChange={() => {}} onIcon={<svg />} offIcon={<svg />}>A</Toggle>);
    expect(resolve(get('.superui-toggle__icon--on'), 'visibility')).toBe('visible');
    expect(resolve(get('.superui-toggle__icon--off'), 'visibility')).toBe('hidden');
    rerender(<Toggle checked={false} onChange={() => {}} onIcon={<svg />} offIcon={<svg />}>A</Toggle>);
    expect(resolve(get('.superui-toggle__icon--on'), 'visibility')).toBe('hidden');
    expect(screen.getByRole('switch')).toHaveAccessibleName('A');
  });

  it('has no icons at size xsmall', () => {
    render(<Toggle size="xsmall" onIcon={<svg />} aria-label="A" />);
    expect(get('.superui-toggle__icon')).toBeNull();
  });

  it('takes id, required and disabled from FormControl', () => {
    render(<FormControl id="news" required disabled><Toggle>News</Toggle></FormControl>);
    const toggle = screen.getByRole('switch');
    expect(toggle).toHaveAttribute('id', 'news');
    expect(toggle).toBeRequired();
    expect(toggle).toBeDisabled();
  });
});
