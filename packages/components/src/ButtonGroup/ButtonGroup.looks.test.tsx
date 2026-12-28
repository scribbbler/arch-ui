import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';
import { createStyleResolver } from '../test-utils/cascade';
import { ButtonGroup } from './ButtonGroup';

const resolveStyle = createStyleResolver(['Button/Button.css', 'ButtonGroup/ButtonGroup.css']);
const buttons = [<Button key="a">Mon</Button>, <Button key="b">Tue</Button>];
const pressed = () => screen.getAllByRole('button').map((button) => button.getAttribute('aria-pressed'));

describe('ButtonGroup that keeps the choice', () => {
  it('picks one', async () => {
    const onChange = vi.fn();
    render(<ButtonGroup defaultSelected={0} onChange={onChange}>{buttons}</ButtonGroup>);
    await userEvent.click(screen.getByText('Tue'));
    expect(pressed()).toEqual(['false', 'true']);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), 1);
  });

  it('picks several, from nothing', async () => {
    render(<ButtonGroup mode="checkbox" defaultSelected={[]}>{buttons}</ButtonGroup>);
    await userEvent.click(screen.getByText('Mon'));
    await userEvent.click(screen.getByText('Tue'));
    await userEvent.click(screen.getByText('Mon'));
    expect(pressed()).toEqual(['false', 'true']);
  });

  it('stays plain without a choice', async () => {
    render(<ButtonGroup>{buttons}</ButtonGroup>);
    await userEvent.click(screen.getByText('Mon'));
    expect(pressed()).toEqual([null, null]);
  });

  it('draws a line round what is not chosen, and has more space without padding', () => {
    const { rerender } = render(<ButtonGroup isOutlined defaultSelected={0}>{buttons}</ButtonGroup>);
    expect(resolveStyle(screen.getByText('Tue').closest('button') as HTMLElement, 'box-shadow')).toContain('--color-border-control');
    expect(resolveStyle(screen.getByText('Mon').closest('button') as HTMLElement, 'box-shadow') ?? '').not.toContain('--color-border-control');
    rerender(<ButtonGroup kind="minimal">{buttons}</ButtonGroup>);
    expect(resolveStyle(screen.getByRole('group'), 'column-gap')).toBe('var(--spacing-component-large)');
  });
});
