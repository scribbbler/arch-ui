import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import tokens from '@superuikit/tokens/json';
import { contrast } from '@superuikit/tokens/color';
import { Avatar } from './Avatar';

const colorOf = (name: string) =>
  Array.from(screen.getByRole('img', { name }).classList).find((c) => c.startsWith('superui-avatar--color-'));

describe('Avatar options', () => {
  it('shows an icon without a name', () => {
    render(<><Avatar /><Avatar name="  " labels={{ noName: 'Gast' }} /></>);
    expect(screen.getByRole('img', { name: 'Unknown person' }).querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('img', { name: 'Gast' })).toBeInTheDocument();
  });

  it('gives a person the same color every time, and only when asked', () => {
    render(<><Avatar name="Ada Park" isColored /><Avatar name="ada park " isColored /><Avatar name="Bo" /><Avatar isColored /></>);
    const [first] = screen.getAllByRole('img');
    expect(first.className).toMatch(/--color-[1-6]/);
    expect(colorOf('Ada Park')).toBe(Array.from(screen.getAllByRole('img')[1].classList).find((c) => c.includes('--color-')));
    expect(colorOf('Bo')).toBeUndefined();
    expect(colorOf('Unknown person')).toBeUndefined();
  });

  it('uses all six colors, and the initials can be read on each', () => {
    const names = Array.from({ length: 60 }, (_, i) => `Person ${i}`);
    render(<>{names.map((name) => <Avatar key={name} name={name} isColored />)}</>);
    expect(new Set(names.map(colorOf)).size).toBe(6);
    const all = tokens as unknown as Record<string, { $value: string }>;
    for (let i = 1; i <= 6; i += 1) {
      expect(contrast(all['avatar-text-colored'].$value, all[`avatar-bg-${i}`].$value)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
