import React, { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { FormControl, FormErrorMessage, FormLabel } from '../FormControl';
import { placeTwoValues } from '../Slider/sliderScale';
import { RangeSlider, type RangeSliderProps } from '.';

const euros = (value: number) => `€${value}`;

/** jsdom has no layout. This gives the line a width of 100px, so 1px is 1%. */
const withLine = () =>
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 48));

/** jsdom has no PointerEvent with a place. */
const point = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', clientX = 0) => {
  const area = document.querySelector('.superui-range-slider__area') as HTMLElement;
  const event = createEvent[type](area);
  Object.defineProperties(event, { clientX: { value: clientX }, button: { value: 0 } });
  fireEvent(area, event);
};

describe('RangeSlider', () => {
  const setup = (props: Partial<RangeSliderProps> = {}) => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    render(
      <RangeSlider aria-label="Price" defaultValue={[20, 60]} {...{ onChange, onChangeEnd }} {...props} />
    );
    const [low, high] = screen.getAllByRole('slider');
    return { low, high, onChange, onChangeEnd };
  };

  it('names the pair and each handle', () => {
    const { low, high } = setup({ formatValue: euros });
    expect(screen.getByRole('group', { name: 'Price' })).toBeInTheDocument();
    expect(low).toHaveAccessibleName('Lowest');
    expect(high).toHaveAccessibleName('Highest');
    expect(low).toHaveValue('20');
    expect(high).toHaveAttribute('aria-valuetext', '€60');
  });

  it('starts with all of the line', () => {
    render(<RangeSlider aria-label="Price" min={10} max={50} />);
    expect(screen.getAllByRole('slider').map((s) => (s as HTMLInputElement).value)).toEqual(['10', '50']);
  });

  it('moves one handle with the keys, up to the other one', () => {
    const { low, high, onChange, onChangeEnd } = setup();
    fireEvent.change(low, { target: { value: 30 } });
    expect(onChange).toHaveBeenLastCalledWith([30, 60]);
    fireEvent.change(low, { target: { value: 80 } });
    expect(onChange).toHaveBeenLastCalledWith([60, 60]);
    expect(low).toHaveValue('60');
    fireEvent.change(high, { target: { value: 10 } });
    expect(high).toHaveValue('60');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChangeEnd).toHaveBeenCalledTimes(2);
  });

  it('moves the nearest handle with a press, then follows the pointer', () => {
    const line = withLine();
    const { low, high, onChange, onChangeEnd } = setup({ step: 5 });
    point('pointerDown', 52);
    expect(high).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith([20, 50]);
    point('pointerMove', 71);
    expect(onChange).toHaveBeenLastCalledWith([20, 70]);
    point('pointerMove', 3);
    expect(onChange).toHaveBeenLastCalledWith([20, 20]);
    expect(onChangeEnd).not.toHaveBeenCalled();
    point('pointerUp');
    expect(onChangeEnd).toHaveBeenCalledExactlyOnceWith([20, 20]);
    point('pointerMove', 90);
    expect(high).toHaveValue('20');
    expect(low).toHaveValue('20');
    line.mockRestore();
  });

  it.each([
    [70, [50, 70]],
    [30, [30, 50]],
  ])('goes to the side people pull when both handles are in one place (%s)', (to, expected) => {
    const line = withLine();
    const { onChange } = setup({ defaultValue: [50, 50] });
    point('pointerDown', 50);
    expect(onChange).not.toHaveBeenCalled();
    point('pointerMove', to);
    expect(onChange).toHaveBeenLastCalledWith(expected);
    line.mockRestore();
  });

  it('stays put when the app keeps the old values', () => {
    const { low } = setup({ value: [10, 90] });
    fireEvent.change(low, { target: { value: 30 } });
    expect(low).toHaveValue('10');
  });

  it.each([{ disabled: true }, { readOnly: true }])('does not move with %o', (props) => {
    const line = withLine();
    const { low, onChange } = setup(props);
    point('pointerDown', 10);
    fireEvent.change(low, { target: { value: 30 } });
    expect(onChange).not.toHaveBeenCalled();
    line.mockRestore();
  });

  it('sends both values, and goes back when its form is reset', async () => {
    const { container } = render(
      <form>
        <RangeSlider aria-label="Price" defaultValue={[20, 60]} startName="from" endName="to" />
        <button type="reset">Reset</button>
      </form>
    );
    fireEvent.change(screen.getAllByRole('slider')[0], { target: { value: 40 } });
    const data = () => Object.fromEntries(new FormData(container.querySelector('form') as HTMLFormElement));
    expect(data()).toEqual({ from: '40', to: '60' });
    await userEvent.click(screen.getByRole('button'));
    await vi.waitFor(() => expect(data()).toEqual({ from: '20', to: '60' }));
  });

  it('passes axe in a FormControl, and renders on a server', async () => {
    function Field() {
      const [price, setPrice] = useState<[number, number]>([20, 60]);
      return (
        <FormControl id="price" invalid>
          <FormLabel>Price</FormLabel>
          <RangeSlider value={price} onChange={setPrice} marks={[{ value: 0, label: 'Free' }]} showValue="drag" />
          <FormErrorMessage>Nothing costs that.</FormErrorMessage>
        </FormControl>
      );
    }
    const { container } = render(<StrictMode><Field /></StrictMode>);
    expect(screen.getByRole('group', { name: 'Price' })).toBeInTheDocument();
    expect(screen.getAllByRole('slider')[1]).toHaveAccessibleDescription('Nothing costs that.');
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<Field />)).toContain('superui-range-slider');
  });
});

describe('the two values', () => {
  it.each([
    ['in the middle of its handle', [0, 0.5], [0, 80]],
    ['apart when they would touch', [0.5, 0.5], [58, 102]],
    ['on the line at the start', [0, 0], [0, 44]],
    ['on the line at the end', [1, 1], [116, 160]],
  ] as const)('puts each one %s', (_, ratios, starts) => {
    expect(placeTwoValues([...ratios], [40, 40], 4, 200)).toEqual(starts);
  });

  it('moves them there', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
    render(<RangeSlider defaultValue={[0, 50]} showValue="always" formatValue={euros} />);
    /* jsdom has every box at 0, so the shift is the whole way. */
    expect(screen.getByText('€50').style.getPropertyValue('--superui-slider-shift')).toBe('80px');
    vi.restoreAllMocks();
  });
});
