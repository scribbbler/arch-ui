import { createRef } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { DarkTheme, useTheme } from '../Theme';
import { useLocale } from '../Locale';
import { AppProvider } from '.';

function Reader() {
  const { dialog, modal } = useLocale();
  return <p>{[useTheme()?.name, dialog.confirm, modal.close].join(', ')}</p>;
}
const root = document.documentElement;

describe('AppProvider', () => {
  it('sets the look of the page, and puts it back', () => {
    const { unmount } = render(<AppProvider theme={DarkTheme} accent="blue" density="compact" />);
    expect(root).toHaveAttribute('data-theme', 'dark');
    expect(root).toHaveAttribute('data-accent', 'blue');
    expect(root).toHaveAttribute('data-density', 'compact');
    unmount();
    expect(root).not.toHaveAttribute('data-theme');
  });

  it('gives words, and English for the rest', () => {
    render(<AppProvider locale={{ dialog: { confirm: 'Weiter' } }}><Reader /></AppProvider>);
    expect(screen.getByText('Super UI Light, Weiter, Close')).toBeInTheDocument();
  });

  it('can style one part of a page', () => {
    const { container } = render(<AppProvider theme={DarkTheme} applyToRoot={false}><Reader /></AppProvider>);
    expect(root).not.toHaveAttribute('data-theme');
    expect(container.firstElementChild).toHaveAttribute('data-theme', 'dark');
  });

  it('has one layer manager, and takes a ref', async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<AppProvider ref={ref}><Reader /></AppProvider>);
    expect(ref.current).toHaveClass('superui-layer-manager');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders on a server', () => {
    expect(renderToString(<AppProvider theme={DarkTheme}><Reader /></AppProvider>)).toContain('Super UI Dark, Confirm, Close');
  });
});
