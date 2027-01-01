import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { FormControl, FormErrorMessage, FormLabel } from '../FormControl';
import { Slider } from '.';

const euros = (value: number) => `€${value}`;

describe('Slider — around the line', () => {
  it('is only the line without extras', () => {
    const { container } = render(<Slider aria-label="Heat" />);
    expect(container.firstElementChild?.childElementCount).toBe(1);
    expect(container.firstElementChild).toHaveClass('superui-slider-wrapper', { exact: true });
  });

  it('shows and says the value in words', () => {
    render(<Slider aria-label="Price" defaultValue={20} showValue="always" formatValue={euros} />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-valuetext', '€20');
    fireEvent.change(slider, { target: { value: 35 } });
    expect(screen.getByText('€35').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(slider).toHaveAttribute('aria-valuetext', '€35');
  });

  it('shows marks that are on the line, and words at the ends', () => {
    render(
      <Slider
        aria-label="Heat"
        max={10}
        marks={[{ value: 0, label: 'Off' }, { value: 5 }, { value: 10, label: 'Hot' }, { value: 11, label: 'No' }]}
        startContent="Low"
        endContent="High"
      />
    );
    expect(document.querySelectorAll('.superui-slider__tick')).toHaveLength(3);
    expect(screen.getByText('Off')).toHaveClass('superui-slider__mark-label--first');
    expect(screen.getByText('Hot')).toHaveClass('superui-slider__mark-label--last');
    expect(screen.queryByText('No')).not.toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('says when people let go', () => {
    const onChangeEnd = vi.fn();
    render(<Slider aria-label="Heat" onChangeEnd={onChangeEnd} />);
    const slider = screen.getByRole('slider') as HTMLInputElement;
    fireEvent.input(slider, { target: { value: 60 } });
    expect(onChangeEnd).not.toHaveBeenCalled();
    act(() => void slider.dispatchEvent(new Event('change', { bubbles: true })));
    expect(onChangeEnd).toHaveBeenCalledExactlyOnceWith(60);
  });

  it('can be reached but not changed when read-only', () => {
    const onChange = vi.fn();
    render(<Slider aria-label="Heat" readOnly value={20} onChange={onChange} />);
    const slider = screen.getByRole('slider');
    expect(slider).toBeEnabled();
    expect(slider).toHaveAttribute('aria-readonly', 'true');
    expect(fireEvent.keyDown(slider, { key: 'ArrowRight' })).toBe(false);
    expect(fireEvent.keyDown(slider, { key: 'Tab' })).toBe(true);
    fireEvent.change(slider, { target: { value: 50 } });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('takes its name, message and state from FormControl', () => {
    render(
      <FormControl id="heat" invalid>
        <FormLabel>Heat</FormLabel>
        <Slider />
        <FormErrorMessage>Too hot</FormErrorMessage>
      </FormControl>
    );
    const slider = screen.getByRole('slider', { name: 'Heat' });
    expect(slider).toHaveAccessibleDescription('Too hot');
    expect(slider).toBeInvalid();
    expect(slider).toHaveClass('superui-slider--error');
  });
});
