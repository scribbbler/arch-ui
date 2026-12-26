import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppNavBar } from './AppNavBar';

describe('AppNavBar — second line under the name', () => {
  it('shows it, and says it', () => {
    render(<AppNavBar person={{ name: 'Ada Clay', description: 'Kiln Street', items: [] }} />);
    const button = screen.getByRole('button', { name: 'Ada Clay, your account, Kiln Street' });
    expect(button).toHaveTextContent('Kiln Street');
  });

  it('has none without it', () => {
    render(<AppNavBar person={{ name: 'Ada Clay', items: [] }} />);
    expect(screen.getByRole('button', { name: 'Ada Clay, your account' })).toBeInTheDocument();
    expect(document.querySelector('.superui-app-nav-bar__person-description')).toBeNull();
  });
});
