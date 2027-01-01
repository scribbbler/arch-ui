import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Portal } from './Portal';
import { ThemeProvider, createTheme } from '../Theme';

/* ─── Portal — rendering ─────────────────────────────────────────────────────── */

describe('Portal — rendering', () => {
  it('renders children into document.body by default', () => {
    render(<Portal><div data-testid="portal-child">hello</div></Portal>);
    const child = screen.getByTestId('portal-child');
    expect(child).toBeInTheDocument();
    expect(document.body.contains(child)).toBe(true);
  });

  it('renders children into a custom container', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    render(
      <Portal container={container}>
        <div data-testid="custom-portal-child">custom</div>
      </Portal>
    );

    const child = screen.getByTestId('custom-portal-child');
    expect(child).toBeInTheDocument();
    expect(container.contains(child)).toBe(true);

    document.body.removeChild(container);
  });

  it('renders nothing when container is null until mounted', () => {
    const { container: renderContainer } = render(
      <Portal container={null}>
        <span data-testid="null-container-child">content</span>
      </Portal>
    );
    // After mounting, content should be in document.body (not inside renderContainer)
    const child = screen.getByTestId('null-container-child');
    expect(child).toBeInTheDocument();
    expect(renderContainer.contains(child)).toBe(false);
  });
});

/* ─── Portal — multiple children ─────────────────────────────────────────────── */

describe('Portal — multiple children', () => {
  it('renders multiple children', () => {
    render(
      <Portal>
        <div data-testid="child-a">A</div>
        <div data-testid="child-b">B</div>
      </Portal>
    );
    expect(screen.getByTestId('child-a')).toBeInTheDocument();
    expect(screen.getByTestId('child-b')).toBeInTheDocument();
  });
});

/* ─── Portal — cleanup ───────────────────────────────────────────────────────── */

describe('Portal — cleanup', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    return () => {
      if (document.body.contains(container)) {
        document.body.removeChild(container);
      }
    };
  });

  it('unmounts portal content when component is unmounted', () => {
    const { unmount } = render(
      <Portal container={container}>
        <div data-testid="unmount-test">content</div>
      </Portal>
    );

    expect(screen.getByTestId('unmount-test')).toBeInTheDocument();
    unmount();
    expect(screen.queryByTestId('unmount-test')).not.toBeInTheDocument();
  });
});

/* ─── Portal — theme ─────────────────────────────────────────────────────────── */

describe('Portal — theme', () => {
  const dialog = <Portal><p data-testid="child">hello</p></Portal>;
  const wrapper = () => screen.getByTestId('child').parentElement as HTMLElement;

  const settings = () => ['data-theme', 'data-accent', 'data-density', 'class'].map((name) => wrapper().getAttribute(name));
  const none = [null, null, null, null];

  it('sets nothing when nothing around it sets a theme', () => {
    render(dialog);
    expect(settings()).toEqual(none);
    expect(document.querySelector('template')).toBeNull();
  });

  it('sets nothing when the whole page has the theme', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    render(dialog);
    expect(settings()).toEqual(none);
    document.documentElement.removeAttribute('data-theme');
  });

  it('copies the closest theme, accent and density around it', () => {
    render(
      <div data-theme="dark" data-accent="teal">
        <div data-accent="purple" data-density="compact">{dialog}</div>
      </div>
    );
    expect(wrapper()).toHaveAttribute('data-theme', 'dark');
    expect(wrapper()).toHaveAttribute('data-accent', 'purple');
    expect(wrapper()).toHaveAttribute('data-density', 'compact');
    expect(wrapper().parentElement).toBe(document.body);
  });

  it('reads the dark class as the dark theme', () => {
    render(<div className="dark">{dialog}</div>);
    expect(wrapper()).toHaveAttribute('data-theme', 'dark');
  });

  it('copies nothing when the container is in the same section', () => {
    function Section() {
      const [container, setContainer] = React.useState<HTMLElement | null>(null);
      return (
        <div data-theme="dark">
          <div ref={setContainer} data-testid="container" />
          {container && <Portal container={container}><p data-testid="child">hello</p></Portal>}
        </div>
      );
    }
    render(<Section />);
    expect(wrapper().parentElement).toBe(screen.getByTestId('container'));
    expect(settings()).toEqual(none);
  });

  it("copies a ThemeProvider's own values, and follows its changes", () => {
    const light = createTheme({ colorScheme: 'light', primitives: { baseRadius: '2px' } });
    const dark = createTheme({ colorScheme: 'dark' });
    const { rerender } = render(<ThemeProvider theme={light} accent="blue">{dialog}</ThemeProvider>);
    expect(wrapper()).toHaveAttribute('data-theme', 'light');
    expect(wrapper()).toHaveClass('superui-theme');
    expect(wrapper().style.getPropertyValue('--radius-component-medium')).toBe('2px');

    rerender(<ThemeProvider theme={light} accent="green">{dialog}</ThemeProvider>);
    expect(wrapper()).toHaveAttribute('data-accent', 'green');

    rerender(<ThemeProvider theme={dark}>{dialog}</ThemeProvider>);
    expect(wrapper()).toHaveAttribute('data-theme', 'dark');
    expect(wrapper()).toHaveClass('dark');
    expect(wrapper()).not.toHaveAttribute('data-accent');
    expect(wrapper().style.getPropertyValue('--radius-component-medium')).toBe('');
  });

  it('follows a theme that is added, changed and removed later, and keeps the content', async () => {
    const { container } = render(<Portal><input data-testid="child" /></Portal>);
    const child = screen.getByTestId('child');
    container.setAttribute('data-theme', 'dark');
    await waitFor(() => expect(wrapper()).toHaveAttribute('data-theme', 'dark'));
    container.setAttribute('data-accent', 'teal');
    await waitFor(() => expect(wrapper()).toHaveAttribute('data-accent', 'teal'));
    container.removeAttribute('data-theme');
    await waitFor(() => expect(wrapper()).not.toHaveAttribute('data-theme'));
    container.classList.add('dark');
    await waitFor(() => expect(wrapper()).toHaveAttribute('data-theme', 'dark'));
    expect(screen.getByTestId('child')).toBe(child);
  });

  it('shares one observer, ignores other classes, and stops with the last Portal', async () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe');
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const closest = vi.spyOn(Element.prototype, 'closest');
    const first = render(<Portal>One</Portal>);
    const second = render(<Portal>Two</Portal>);
    expect(observe).toHaveBeenCalledTimes(1);

    closest.mockClear();
    first.container.classList.add('open');
    await Promise.resolve();
    expect(closest).not.toHaveBeenCalled();

    first.unmount();
    expect(disconnect).not.toHaveBeenCalled();
    second.unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });

  it('renders on a server, where there is no page to watch', () => {
    expect(renderToString(dialog)).toBe('<template></template>');
  });
});
