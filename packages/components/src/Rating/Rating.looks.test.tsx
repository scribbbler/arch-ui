import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Rating } from './Rating';

describe('Rating — icons', () => {
  it('shows five faces and lights up only the chosen one', async () => {
    const onChange = vi.fn();
    const { container } = render(<Rating aria-label="Delivery" icon="face" count={3} value={4} onChange={onChange} />);
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-label'))).toEqual(['Very bad', 'Bad', 'Okay', 'Good', 'Very good']);
    expect(container.querySelectorAll('.superui-rating__star--filled')).toHaveLength(1);
    expect(screen.getByRole('radio', { name: 'Good' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Very good' }));
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it('shows hearts and own icons', () => {
    render(<><Rating aria-label="A" icon="heart" value={2} /><Rating aria-label="B" count={3} value={2} icon={{ empty: <i>o</i>, filled: <i>x</i> }} /></>);
    expect(screen.getByRole('radio', { name: '2 hearts' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '2 points' })).toBeChecked();
    expect(screen.getAllByText('x')).toHaveLength(2);
    expect(screen.getAllByText('o')).toHaveLength(1);
  });
});

describe('Rating — compact', () => {
  it('shows a number and says it in words', async () => {
    const { container } = render(<Rating isCompact value={4.72} reviewCount={1284} />);
    expect(screen.getByRole('img', { name: '4.7 out of 5, 1,284 reviews' })).toHaveTextContent('4.7(1,284)');
    expect(screen.queryByRole('radio')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says when there is no rating', () => {
    render(<><Rating isCompact /><Rating isCompact value={1} reviewCount={1} labels={{ none: 'Neu' }} /></>);
    expect(screen.getByText('No ratings yet')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1 out of 5, 1 review' })).toBeInTheDocument();
  });
});
