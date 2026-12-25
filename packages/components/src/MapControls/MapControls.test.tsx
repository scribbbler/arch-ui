import React, { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { MapControls } from './MapControls';

const noop = () => {};
const names = () => screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'));

describe('MapControls', () => {
  it('shows only the buttons you handle, in one order', () => {
    const { rerender } = render(<MapControls onZoomIn={noop} onZoomOut={noop} />);
    expect(screen.getByRole('group')).toHaveAccessibleName('Map controls');
    expect(names()).toEqual(['Zoom in', 'Zoom out']);
    rerender(<MapControls onZoomIn={noop} onZoomOut={noop} onLocate={noop} onLayersClick={noop} />);
    expect(names()).toEqual(['Map layers', 'Find me', 'Zoom in', 'Zoom out']);
  });

  it('calls each handler', async () => {
    const calls: string[] = [];
    render(
      <MapControls
        onZoomIn={() => calls.push('in')}
        onZoomOut={() => calls.push('out')}
        onLocate={() => calls.push('me')}
        onLayersClick={() => calls.push('layers')}
      />
    );
    for (const button of screen.getAllByRole('button')) await userEvent.click(button);
    expect(calls).toEqual(['layers', 'me', 'in', 'out']);
  });

  it('keeps focus on a zoom button at its limit, and stops it', async () => {
    const onZoomIn = vi.fn();
    const { rerender } = render(<MapControls onZoomIn={onZoomIn} />);
    const button = screen.getByRole('button');
    button.focus();
    rerender(<MapControls onZoomIn={onZoomIn} canZoomIn={false} />);
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Enter} ');
    expect(onZoomIn).not.toHaveBeenCalled();
  });

  it('says if the layers are open', () => {
    const { rerender } = render(<MapControls onLayersClick={noop} isLayersOpen={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    rerender(<MapControls onLayersClick={noop} isLayersOpen />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('says how finding someone goes, after they ask', async () => {
    const { rerender } = render(<MapControls onLocate={noop} locateStatus="found" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^$/);
    await userEvent.click(screen.getByRole('button'));
    rerender(<MapControls onLocate={noop} locateStatus="busy" />);
    expect(screen.getByRole('status')).toHaveTextContent('Finding you');
    rerender(<MapControls onLocate={noop} locateStatus="found" />);
    expect(screen.getByRole('status')).toHaveTextContent('The map shows where you are');
  });

  it('explains a refusal only after someone asks, and closes with Escape or a button', async () => {
    render(<MapControls onLocate={noop} locateStatus="denied" />);
    const locate = screen.getByRole('button', { name: 'Find me' });
    expect(screen.queryByText(/browser settings/)).toBeNull();
    await userEvent.click(locate);
    expect(screen.getByRole('status')).toHaveTextContent(/browser settings/);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText(/browser settings/)).toBeNull();
    expect(locate).toHaveFocus();
    await userEvent.click(locate);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText(/browser settings/)).toBeNull();
    expect(locate).toHaveFocus();
  });

  it('takes your own buttons, words, corner, ref and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MapControls ref={ref} corner="top-start" className="mine" data-x="1" onZoomIn={noop} labels={{ zoomIn: 'Dichterbij' }}>
        <button type="button">Whole town</button>
      </MapControls>
    );
    expect(ref.current).toHaveClass('mine', 'superui-map-controls--top-start');
    expect(ref.current).toHaveAttribute('data-x', '1');
    expect(screen.getByRole('button', { name: 'Dichterbij' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Whole town' })).toBeInTheDocument();
  });

  it('renders on the server and has no accessibility problems', async () => {
    expect(renderToString(<MapControls onZoomIn={noop} />)).toContain('Zoom in');
    const { container } = render(<MapControls onZoomIn={noop} onLocate={noop} locateStatus="denied" onLayersClick={noop} isLayersOpen={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Find me' }));
    expect((await axe(container)).violations).toEqual([]);
  });
});
