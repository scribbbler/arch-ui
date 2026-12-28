import React, { createRef } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { getMapMarkerAnchor, MapMarker, type MapMarkerProps } from './MapMarker';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('MapMarker — rendering', () => {
  it('renders without crashing', () => {
    render(<MapMarker />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('renders with a label', () => {
    render(<MapMarker label="HQ" />);
    expect(screen.getByText('HQ')).toBeInTheDocument();
  });

  it('renders the pin structure', () => {
    const { container } = render(<MapMarker label="Test" />);
    expect(container.querySelector('.superui-map-marker__pin')).toBeInTheDocument();
    expect(container.querySelector('.superui-map-marker__head')).toBeInTheDocument();
    expect(container.querySelector('.superui-map-marker__tail')).toBeInTheDocument();
    expect(container.querySelector('.superui-map-marker__label')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = render(<MapMarker className="my-marker" />);
    expect(container.querySelector('.superui-map-marker')).toHaveClass('superui-map-marker', 'my-marker');
  });
});

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

describe('MapMarker — sizes', () => {
  const sizes = ['small', 'medium', 'large'] as const;

  sizes.forEach((size) => {
    it(`applies the "${size}" size class`, () => {
      const { container } = render(<MapMarker size={size} />);
      expect(container.querySelector('.superui-map-marker')).toHaveClass(`superui-map-marker--${size}`);
    });
  });

  it('defaults to size="medium"', () => {
    const { container } = render(<MapMarker />);
    expect(container.querySelector('.superui-map-marker')).toHaveClass('superui-map-marker--medium');
  });
});

/* ─── Variants ───────────────────────────────────────────────────────────────── */

describe('MapMarker — variants', () => {
  const variants = ['default', 'active', 'muted'] as const;

  variants.forEach((variant) => {
    it(`applies the "${variant}" variant class`, () => {
      const { container } = render(<MapMarker variant={variant} />);
      expect(container.querySelector('.superui-map-marker')).toHaveClass(`superui-map-marker--${variant}`);
    });
  });

  it('defaults to variant="default"', () => {
    const { container } = render(<MapMarker />);
    expect(container.querySelector('.superui-map-marker')).toHaveClass('superui-map-marker--default');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('MapMarker — accessibility', () => {
  it('sets aria-label from label prop', () => {
    render(<MapMarker label="Office" />);
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Office');
  });

  it('defaults aria-label to "Map marker" when no label', () => {
    render(<MapMarker />);
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Map marker');
  });

  it('hides the tail from assistive technology', () => {
    const { container } = render(<MapMarker />);
    expect(container.querySelector('.superui-map-marker__tail')).toHaveAttribute('aria-hidden', 'true');
  });
});

/* ─── forwardRef ─────────────────────────────────────────────────────────────── */

describe('MapMarker — forwardRef', () => {
  it('forwards a ref to the root div', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<MapMarker ref={ref} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});

/* ─── Parts ──────────────────────────────────────────────────────────────────── */

describe('MapMarker — parts', () => {
  it.each([
    ['pointer', '.superui-map-marker__tail'],
    ['short', '.superui-map-marker__needle--short'],
    ['long', '.superui-map-marker__needle--long'],
  ] as const)('draws the "%s" stem', (stem, selector) => {
    const { container } = render(<MapMarker stem={stem} />);
    expect(container.querySelector(selector)).toBeInTheDocument();
  });

  it('draws nothing below a marker without a stem', () => {
    const { container } = render(<MapMarker stem="none" />);
    expect(container.querySelector('.superui-map-marker__tail, .superui-map-marker__needle')).toBeNull();
  });

  it('makes its name from the label, caption and badge', () => {
    render(<MapMarker label="Desks" caption="Mill Street" badge={3} badgeLabel="3 places left" />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Desks, Mill Street, 3 places left');
  });

  it('has a name without any text', () => {
    render(<MapMarker icon={<svg />} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Map marker');
  });

  it('takes another name and other words', () => {
    render(<><MapMarker label="1" aria-label="Café" /><MapMarker labels={{ marker: 'Kaartspeld' }} /></>);
    expect(screen.getAllByRole('img').map((el) => el.getAttribute('aria-label'))).toEqual(['Café', 'Kaartspeld']);
  });

  it('marks the selected, outlined and lifted states', () => {
    const { container } = render(<MapMarker isSelected hasOutline isDragging />);
    expect(container.firstChild).toHaveClass(
      'superui-map-marker--selected', 'superui-map-marker--outlined', 'superui-map-marker--lifted'
    );
  });

  it('repeats the whole shape for its edge, and once more when selected', () => {
    const { container, rerender } = render(<MapMarker label="Park" hasOutline />);
    const edges = () => [...container.querySelectorAll('.superui-map-marker__edge')];
    const outline = container.querySelector('.superui-map-marker__stem .superui-map-marker__tail-fill')?.getAttribute('d');
    expect(edges()).toHaveLength(1);
    rerender(<MapMarker label="Park" hasOutline isSelected />);
    expect(edges()).toHaveLength(2);
    edges().forEach((edge) => {
      expect(edge).toHaveAttribute('aria-hidden', 'true');
      expect(edge.querySelector('.superui-map-marker__tail-fill')).toHaveAttribute('d', outline);
    });
  });

  it('keeps its words clear of the badge', () => {
    const { container } = render(<MapMarker label="Desks" badge={3} />);
    const head = container.querySelector('.superui-map-marker__head') as Element;
    const resolve = createStyleResolver(['MapMarker/MapMarker.css']);
    /* The badge covers the last 8px of the marker, and the words stop 12px before the end. */
    expect(resolve(head, 'padding')).toBe('var(--spacing-component-xsmall) var(--spacing-component-medium)');
    expect(resolve(container.querySelector('.superui-map-marker__badge') as Element, 'inset-inline-start')).toContain('--spacing-component-small');
  });

  it('gives the point that touches the map', () => {
    expect(getMapMarkerAnchor()).toEqual({ x: 0.5, y: 1 });
    expect(getMapMarkerAnchor({ stem: 'long' })).toEqual({ x: 0.5, y: 1 });
    expect(getMapMarkerAnchor({ stem: 'none' })).toEqual({ x: 0.5, y: 0.5 });
  });

  it('puts that point on its position', () => {
    const { container } = render(<MapMarker position={{ x: 120, y: 80 }} />);
    const { style } = container.firstChild as HTMLElement;
    expect(style.getPropertyValue('--superui-map-x')).toBe('120px');
    expect(style.getPropertyValue('--superui-map-y')).toBe('80px');
  });

  it('is not placed without a position', () => {
    const { container } = render(<MapMarker />);
    expect(container.firstChild).not.toHaveClass('superui-map-placed');
  });

  it('renders on the server', () => {
    expect(renderToString(<MapMarker label="Office" isDraggable defaultPosition={{ x: 1, y: 2 }} />)).toContain('Office');
  });
});

/* ─── Button ─────────────────────────────────────────────────────────────────── */

describe('MapMarker — pressed', () => {
  it('is a button that says if it is chosen', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<MapMarker label="Office" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Office' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.tab();
    await userEvent.keyboard('{Enter} ');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(3);
    rerender(<MapMarker label="Office" onClick={onClick} isSelected />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('has no accessibility problems', async () => {
    const { container } = render(
      <>
        <MapMarker label="Office" badge={2} badgeLabel="2 places" caption="Mill Street" />
        <MapMarker label="Café" onClick={() => {}} isSelected />
        <MapMarker aria-label="Meeting point" isDraggable defaultPosition={{ x: 1, y: 1 }} positionText="Mill Street 4" />
      </>
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});

/* ─── Moving ─────────────────────────────────────────────────────────────────── */

describe('MapMarker — moved', () => {
  const at = (container: HTMLElement) => {
    const { style } = container.querySelector('.superui-map-marker') as HTMLElement;
    return [style.getPropertyValue('--superui-map-x'), style.getPropertyValue('--superui-map-y')].join(' ');
  };
  const setup = (props: Partial<MapMarkerProps> = {}) => {
    const onPositionChange = vi.fn();
    const onMoveEnd = vi.fn();
    const view = render(
      <MapMarker
        aria-label="Meeting point"
        isDraggable
        defaultPosition={{ x: 100, y: 100 }}
        onPositionChange={onPositionChange}
        onMoveEnd={onMoveEnd}
        {...props}
      />
    );
    return { ...view, onPositionChange, onMoveEnd, button: screen.getByRole('button') };
  };
  const pointer = (type: string, element: Element, x: number, y: number) =>
    fireEvent(element, Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }), { pointerId: 1 }));

  it('needs a position to move', () => {
    render(<MapMarker isDraggable />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('says how to move it, and is not a toggle', () => {
    const { button } = setup();
    expect(button).toHaveAccessibleDescription(/arrow keys/);
    expect(button).not.toHaveAttribute('aria-pressed');
  });

  it('moves with the arrow keys, and in small steps with Shift', () => {
    const { container, button, onMoveEnd } = setup();
    fireEvent.keyDown(button, { key: 'ArrowRight' });
    fireEvent.keyDown(button, { key: 'ArrowRight' });
    fireEvent.keyDown(button, { key: 'ArrowUp', shiftKey: true });
    expect(at(container)).toBe('116px 99px');
    expect(onMoveEnd).not.toHaveBeenCalled();
    fireEvent.keyUp(button, { key: 'ArrowUp' });
    expect(onMoveEnd).toHaveBeenCalledExactlyOnceWith({ x: 116, y: 99 });
  });

  it('moves right with the right arrow in right to left text, because a map is not mirrored', () => {
    render(<div dir="rtl"><MapMarker isDraggable defaultPosition={{ x: 10, y: 10 }} /></div>);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'ArrowRight' });
    expect(at(document.body)).toBe('18px 10px');
  });

  it('goes back with Escape', () => {
    const { container, button, onMoveEnd } = setup();
    fireEvent.keyDown(button, { key: 'ArrowLeft' });
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(at(container)).toBe('100px 100px');
    expect(onMoveEnd).toHaveBeenLastCalledWith({ x: 100, y: 100 });
  });

  it('leaves shortcuts of the browser alone', () => {
    const { button, onPositionChange } = setup();
    expect(fireEvent.keyDown(button, { key: 'ArrowLeft', altKey: true })).toBe(true);
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('moves with a pointer, lifted, and does not count that as a click', () => {
    const onClick = vi.fn();
    const { container, button, onMoveEnd } = setup({ onClick });
    pointer('pointerdown', button, 10, 10);
    pointer('pointermove', button, 40, 5);
    expect(container.firstChild).toHaveClass('superui-map-marker--lifted');
    pointer('pointerup', button, 40, 5);
    fireEvent.click(button);
    expect(at(container)).toBe('130px 95px');
    expect(container.firstChild).not.toHaveClass('superui-map-marker--lifted');
    expect(onMoveEnd).toHaveBeenCalledExactlyOnceWith({ x: 130, y: 95 });
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('still counts a shaky press as a click', () => {
    const onClick = vi.fn();
    const { button, onPositionChange } = setup({ onClick });
    pointer('pointerdown', button, 10, 10);
    pointer('pointermove', button, 12, 11);
    pointer('pointerup', button, 12, 11);
    fireEvent.click(button);
    expect(onPositionChange).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('goes back when a drag is interrupted', () => {
    const { container, button, onMoveEnd } = setup();
    pointer('pointerdown', button, 10, 10);
    pointer('pointermove', button, 60, 60);
    pointer('pointercancel', button, 60, 60);
    expect(at(container)).toBe('100px 100px');
    expect(onMoveEnd).not.toHaveBeenCalled();
  });

  it('keeps the map below still', () => {
    const onMapDown = vi.fn();
    render(<div data-testid="map"><MapMarker isDraggable defaultPosition={{ x: 1, y: 1 }} /></div>);
    screen.getByTestId('map').addEventListener('pointerdown', onMapDown);
    pointer('pointerdown', screen.getByRole('button'), 1, 1);
    expect(onMapDown).not.toHaveBeenCalled();
  });

  it('stays where the app puts it', () => {
    const { container, button, onPositionChange } = setup({ position: { x: 5, y: 5 } });
    fireEvent.keyDown(button, { key: 'ArrowRight' });
    expect(onPositionChange).toHaveBeenCalledWith({ x: 13, y: 5 });
    expect(at(container)).toBe('5px 5px');
  });

  it('says where it is, in words', () => {
    setup({ positionText: 'Mill Street 4' });
    expect(screen.getByRole('status')).toHaveTextContent('Mill Street 4');
  });
});

describe('MapMarker as a dot', () => {
  it.each(['xsmall', 'xxsmall'] as const)('%s lies on the spot, and keeps its words for screen readers', (size) => {
    const { container } = render(
      <MapMarker size={size} shape="square" stem="long" label="Office" badge={3} badgeLabel="3 places left" endEnhancer="4.8" position={{ x: 1, y: 2 }} />
    );
    const root = screen.getByRole('img', { name: 'Office, 3 places left' });
    expect(root).toHaveClass('superui-map-marker--dot', 'superui-map-marker--square');
    expect(container).toHaveTextContent('');
    expect(container.querySelector('.superui-map-marker__stem, .superui-map-marker__badge')).toBeNull();
    expect(root.style.getPropertyValue('--superui-map-anchor-y')).toBe('50%');
    expect(getMapMarkerAnchor({ size })).toEqual({ x: 0.5, y: 0.5 });
  });

  it('can be pressed, and can show a name beside it', () => {
    render(<MapMarker size="xxsmall" caption="Café" onClick={() => {}} />);
    expect(screen.getByRole('button', { name: 'Café' })).toHaveTextContent('Café');
  });
});

describe('MapMarker looks', () => {
  it('draws something after the label, but does not say it', () => {
    render(<MapMarker label="Office" endEnhancer={<span data-testid="end">4.8</span>} />);
    const label = screen.getByText('Office');
    expect(label.nextElementSibling).toContainElement(screen.getByTestId('end'));
    expect(screen.getByRole('img', { name: 'Office' })).toBeInTheDocument();
  });

  it('has a medium stem', () => {
    const { container } = render(<MapMarker stem="medium" />);
    expect(container.querySelector('.superui-map-marker__stem')).toHaveClass('superui-map-marker__needle--medium');
  });

  it('takes your own colors, and still points at its place', () => {
    const ref = createRef<HTMLDivElement>();
    render(<MapMarker ref={ref} label="Open" colors={{ background: '#7A1F1F', text: '#FFFFFF' }} position={{ x: 5, y: 6 }} />);
    expect(ref.current).toHaveClass('superui-map-marker--own-colors');
    expect(ref.current?.style.getPropertyValue('--superui-own-background')).toBe('#7A1F1F');
    expect(ref.current?.style.getPropertyValue('--superui-map-x')).toBe('5px');
  });
});
