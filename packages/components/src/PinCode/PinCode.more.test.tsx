import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { FormControl, FormErrorMessage, FormLabel, PinCode } from '..';

const boxes = () => screen.getAllByRole('textbox') as HTMLInputElement[];
const digits = () => boxes().map((box) => box.value).join('-');
const announced = () =>
  Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);

afterEach(() => {
  document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
});

describe('PinCode: typing and filling', () => {
  it('works on its own, and says when the code is complete', async () => {
    const onComplete = vi.fn();
    render(<PinCode onComplete={onComplete} />);
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard('123');
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.keyboard('4');
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234');
  });

  it('says it again when people type the same code again, but not for the same digit', async () => {
    const onComplete = vi.fn();
    render(<PinCode onComplete={onComplete} />);
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard('1234');
    /* The last digit once more, and the same code from the phone. */
    await userEvent.keyboard('4');
    fireEvent.change(boxes()[0], { target: { value: '1234' } });
    expect(onComplete).toHaveBeenCalledOnce();
    boxes()[3].focus();
    await userEvent.keyboard('{Backspace}4');
    expect(onComplete.mock.calls).toEqual([['1234'], ['1234']]);
  });

  it('takes a whole code that the phone fills in', () => {
    const onComplete = vi.fn();
    render(<PinCode length={6} onComplete={onComplete} />);
    expect(boxes()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    fireEvent.change(boxes()[0], { target: { value: '123 456' } });
    expect(digits()).toBe('1-2-3-4-5-6');
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('123456');
    expect(boxes()[5]).toHaveFocus();
  });

  it('replaces a digit from either side of it', async () => {
    render(<PinCode defaultValue="12" />);
    await userEvent.click(boxes()[0]);
    boxes()[0].setSelectionRange(0, 0);
    await userEvent.keyboard('7');
    boxes()[0].focus();
    boxes()[0].setSelectionRange(1, 1);
    await userEvent.keyboard('8');
    expect(digits()).toBe('8-2--');
  });

  it('stays in the field without autoAdvance', async () => {
    render(<PinCode autoAdvance={false} autoFocus />);
    expect(boxes()[0]).toHaveFocus();
    await userEvent.keyboard('1');
    expect(boxes()[0]).toHaveFocus();
  });

  it('starts again at the first field when the app takes the code away', async () => {
    const App = () => {
      const [value, setValue] = useState('');
      return <PinCode value={value} onChange={setValue} onComplete={() => setTimeout(() => setValue(''))} />;
    };
    render(<App />);
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard('1234');
    await waitFor(() => expect(digits()).toBe('---'));
    expect(boxes()[0]).toHaveFocus();
  });

  it('starts again too when the app takes it away at once', async () => {
    const App = () => {
      const [value, setValue] = useState('');
      return <PinCode value={value} onChange={setValue} onComplete={() => setValue('')} />;
    };
    render(<App />);
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard('1234');
    expect(digits()).toBe('---');
    expect(boxes()[0]).toHaveFocus();
  });

  it('does not change when read-only', async () => {
    const onChange = vi.fn();
    render(<PinCode readOnly defaultValue="1234" onChange={onChange} />);
    await userEvent.click(boxes()[1]);
    await userEvent.keyboard('9{Backspace}');
    await userEvent.paste('5678');
    expect(digits()).toBe('1-2-3-4');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowRight}');
    expect(boxes()[2]).toHaveFocus();
  });

  it('is sent with a form as one value', () => {
    const { container } = render(<form><PinCode name="code" defaultValue="1234" /></form>);
    expect(Array.from(new FormData(container.querySelector('form') as HTMLFormElement))).toEqual([['code', '1234']]);
  });
});

describe('PinCode: checking', () => {
  it('says how the check goes, but nothing at first', async () => {
    const { rerender } = render(<PinCode error />);
    await act(async () => {});
    expect(announced().join('')).toBe('');
    rerender(<PinCode loading />);
    await waitFor(() => expect(announced()).toContain('Checking the code'));
    rerender(<PinCode error />);
    await waitFor(() => expect(announced()).toContain('The code is wrong'));
    rerender(<PinCode positive labels={{ right: 'Stimmt' }} />);
    await waitFor(() => expect(announced()).toContain('Stimmt'));
    expect(screen.getByRole('group')).toHaveClass('superui-pincode--positive');
  });

  it('takes its name, message and state from FormControl', async () => {
    const { container } = render(
      <FormControl id="code" invalid required>
        <FormLabel>Code from your phone</FormLabel>
        <PinCode />
        <FormErrorMessage>That code is too old.</FormErrorMessage>
      </FormControl>
    );
    const group = screen.getByRole('group');
    expect(group).toHaveAccessibleName(/^Code from your phone/);
    expect(group).toHaveAccessibleDescription('That code is too old.');
    expect(boxes()[0]).toHaveAttribute('id', 'code');
    boxes().forEach((box) => {
      expect(box).toBeInvalid();
      expect(box).toBeRequired();
    });
    await userEvent.click(screen.getByText('Code from your phone'));
    expect(boxes()[0]).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('uses words of your own', () => {
    render(<PinCode aria-label="Door code" labels={{ digit: (index) => `Zahl ${index}` }} />);
    expect(screen.getByRole('group', { name: 'Door code' })).toBeInTheDocument();
    expect(boxes()[2]).toHaveAccessibleName('Zahl 3');
  });
});
