import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppNavBar } from './AppNavBar';

describe('AppNavBar — second line under the name', () => {
  it('shows it, and says it', () => {
    render(<AppNavBar person={{ name: 'Ada Reed', description: 'Design team', items: [] }} />);
    const button = screen.getByRole('button', { name: 'Ada Reed, your account, Design team' });
    expect(button).toHaveTextContent('Design team');
  });

  it('has none without it', () => {
    render(<AppNavBar person={{ name: 'Ada Reed', items: [] }} />);
    expect(screen.getByRole('button', { name: 'Ada Reed, your account' })).toBeInTheDocument();
    expect(document.querySelector('.superui-app-nav-bar__person-description')).toBeNull();
  });
});
