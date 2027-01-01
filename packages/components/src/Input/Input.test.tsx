import React from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Input } from './Input';
import {
  FormControl,
  FormLabel,
  FormHelperText,
  FormErrorMessage,
} from '../FormControl/index';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Input — rendering', () => {
  it('renders without crashing', () => {
    render(<Input aria-label="test input" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders a <input> element', () => {
    render(<Input aria-label="field" />);
    expect(screen.getByRole('textbox').tagName).toBe('INPUT');
  });

  it('applies superui-input class', () => {
    render(<Input aria-label="field" />);
    expect(screen.getByRole('textbox')).toHaveClass('superui-input');
  });

  it('applies the default size class superui-input--medium', () => {
    render(<Input aria-label="field" />);
    expect(screen.getByRole('textbox')).toHaveClass('superui-input--medium');
  });

  it('applies the correct size class for each size', () => {
    const sizes = ['small', 'medium', 'large'] as const;
    sizes.forEach((size) => {
      const { unmount } = render(<Input aria-label="field" size={size} />);
      expect(screen.getByRole('textbox')).toHaveClass(`superui-input--${size}`);
      unmount();
    });
  });

  it('forwards a ref to the underlying input element', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="ref input" />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('INPUT');
  });

  it('applies custom className to the wrapper div', () => {
    const { container } = render(<Input aria-label="field" className="my-class" />);
    expect(container.firstChild).toHaveClass('my-class');
  });
});

/* ─── Types ──────────────────────────────────────────────────────────────────── */

describe('Input — type prop', () => {
  it('defaults to type="text"', () => {
    render(<Input aria-label="field" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');
  });

  it('renders type="email"', () => {
    render(<Input aria-label="field" type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('renders type="password"', () => {
    render(<Input aria-label="password" type="password" />);
    // password inputs have no implicit role
    expect(document.querySelector('input[type="password"]')).toBeInTheDocument();
  });

  it('renders type="number"', () => {
    render(<Input aria-label="quantity" type="number" />);
    expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number');
  });

  it('renders type="search"', () => {
    render(<Input aria-label="search" type="search" />);
    expect(screen.getByRole('searchbox')).toHaveAttribute('type', 'search');
  });

  it('renders type="url"', () => {
    render(<Input aria-label="url" type="url" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'url');
  });

  it('renders type="tel"', () => {
    render(<Input aria-label="phone" type="tel" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'tel');
  });
});

/* ─── Disabled state ─────────────────────────────────────────────────────────── */

describe('Input — disabled state', () => {
  it('is disabled when disabled=true', () => {
    render(<Input aria-label="field" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('is not disabled when disabled=false', () => {
    render(<Input aria-label="field" disabled={false} />);
    expect(screen.getByRole('textbox')).not.toBeDisabled();
  });

  it('sets aria-disabled="true" when disabled', () => {
    render(<Input aria-label="field" disabled />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-disabled', 'true');
  });
});

/* ─── readOnly state ─────────────────────────────────────────────────────────── */

describe('Input — readOnly state', () => {
  it('is read-only when readOnly=true', () => {
    render(<Input aria-label="field" readOnly />);
    expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
  });
});

/* ─── Element slots ──────────────────────────────────────────────────────────── */

describe('Input — element slots', () => {
  it('renders leftElement inside the wrapper', () => {
    render(
      <Input
        aria-label="search"
        leftElement={<svg data-testid="left-icon" />}
      />
    );
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
  });

  it('renders rightElement inside the wrapper', () => {
    render(
      <Input
        aria-label="field"
        rightElement={<svg data-testid="right-icon" />}
      />
    );
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
  });

  it('applies has-left class when leftElement is present', () => {
    const { container } = render(
      <Input aria-label="field" leftElement={<span />} />
    );
    expect(container.firstChild).toHaveClass('superui-input-wrapper--has-left');
  });

  it('applies has-right class when rightElement is present', () => {
    const { container } = render(
      <Input aria-label="field" rightElement={<span />} />
    );
    expect(container.firstChild).toHaveClass('superui-input-wrapper--has-right');
  });
});

/* ─── FormControl context integration ────────────────────────────────────────── */

describe('Input — FormControl context', () => {
  it('picks up the id from FormControl context', () => {
    render(
      <FormControl id="ctx-id">
        <Input />
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'ctx-id');
  });

  it('picks up disabled from FormControl context', () => {
    render(
      <FormControl id="ctx-dis" disabled>
        <Input />
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('picks up required from FormControl context', () => {
    render(
      <FormControl id="ctx-req" required>
        <Input />
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-required', 'true');
  });

  it('sets aria-invalid when FormControl is invalid', () => {
    render(
      <FormControl id="ctx-inv" invalid>
        <Input />
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('sets aria-describedby to error id when FormControl is invalid', () => {
    render(
      <FormControl id="ctx-desc" invalid>
        <Input />
        <FormErrorMessage>Error</FormErrorMessage>
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('ctx-desc-error')
    );
  });

  it('sets aria-describedby to include helper id', () => {
    render(
      <FormControl id="ctx-help">
        <Input />
        <FormHelperText>Hint</FormHelperText>
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('ctx-help-helper')
    );
  });

  it('explicit id prop overrides context id', () => {
    render(
      <FormControl id="ctx-override">
        <Input id="explicit-id" />
      </FormControl>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'explicit-id');
  });
});

/* ─── Interaction ────────────────────────────────────────────────────────────── */

describe('Input — interaction', () => {
  it('accepts typed input', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="field" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await user.type(input, 'hello');
    expect(input.value).toBe('hello');
  });

  it('does not accept input when disabled', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="field" disabled />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await user.type(input, 'text').catch(() => {});
    expect(input.value).toBe('');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Input — accessibility', () => {
  it('passes axe with a label via FormControl', async () => {
    const { container } = render(
      <FormControl id="axe-input">
        <FormLabel>Email address</FormLabel>
        <Input type="email" />
        <FormHelperText>We will never share your email.</FormHelperText>
      </FormControl>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe in invalid state', async () => {
    const { container } = render(
      <FormControl id="axe-input-invalid" invalid>
        <FormLabel>Email address</FormLabel>
        <Input type="email" />
        <FormErrorMessage>A valid email is required.</FormErrorMessage>
      </FormControl>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe in disabled state', async () => {
    const { container } = render(
      <FormControl id="axe-input-dis" disabled>
        <FormLabel>Username</FormLabel>
        <Input />
      </FormControl>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with aria-label when used standalone', async () => {
    const { container } = render(
      <Input aria-label="Standalone search field" type="search" />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Clear, show password, loading ──────────────────────────────────────────── */

describe('Input — buttons', () => {
  function Search({ onChange, ...rest }: Partial<React.ComponentProps<typeof Input>>) {
    const [value, setValue] = React.useState('report');
    return (
      <Input
        aria-label="Search"
        clearable
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onChange?.(e);
        }}
        {...rest}
      />
    );
  }

  it('clears with one change, and keeps the focus in the field', async () => {
    const onChange = vi.fn((e: React.ChangeEvent<HTMLInputElement>) => e.target.value);
    render(<Search onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear input' }));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveReturnedWith('');
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('can be cleared with the keyboard, next to a status icon', async () => {
    render(<Search loading labels={{ clear: 'Start over' }} />);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Start over' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('clears a field that keeps its own text', async () => {
    render(<Input aria-label="Search" clearable defaultValue="report" />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear input' }));
    expect(screen.getByRole('textbox')).toHaveValue('');
    await userEvent.type(screen.getByRole('textbox'), 'a');
    expect(screen.getByRole('button', { name: 'Clear input' })).toBeInTheDocument();
  });

  it.each(['disabled', 'readOnly'])('has no clear button when %s', (state) => {
    render(<Search {...{ [state]: true }} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows and hides the password', async () => {
    render(<Input aria-label="Password" type="password" revealable defaultValue="sunny-day" />);
    const field = screen.getByLabelText('Password');
    const button = screen.getByRole('button', { name: 'Show password' });
    expect(field).toHaveAttribute('type', 'password');
    expect(field).toHaveAttribute('spellcheck', 'false');
    await userEvent.click(button);
    expect(field).toHaveAttribute('type', 'text');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button);
    expect(field).toHaveAttribute('type', 'password');
  });

  it('shows no password button on other fields', () => {
    render(<Input aria-label="Name" revealable />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('says that it is loading, and can still be typed in', async () => {
    render(<Input aria-label="Name" loading />);
    const field = screen.getByRole('textbox');
    expect(field).toHaveAccessibleDescription('Loading');
    await userEvent.type(field, 'a');
    expect(field).toHaveValue('a');
  });
});

/* ─── A word at the end ──────────────────────────────────────────────────────── */

describe('Input — a word at an end', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it('makes room for as much as it needs', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(31);
    const { container, rerender } = render(<Input aria-label="Price" leftElement="about" rightElement="EUR" />);
    const field = container.firstElementChild as HTMLElement;
    expect(field.style.getPropertyValue('--superui-input-start-width')).toBe('31px');
    expect(field.style.getPropertyValue('--superui-input-end-width')).toBe('31px');
    rerender(<Input aria-label="Price" />);
    const resolve = createStyleResolver(['Input/Input.css']);
    expect(resolve(screen.getByRole('textbox'), 'padding-inline')).not.toContain('--superui-input');
  });

  it('keeps the Clear button beside it', () => {
    render(<Input aria-label="Price" clearable defaultValue="24" rightElement="EUR" />);
    const resolve = createStyleResolver(['Input/Input.css']);
    expect(resolve(screen.getByRole('button').parentElement as Element, 'inset-inline-end')).toContain('--superui-input-end-width');
    expect(resolve(screen.getByRole('textbox'), 'padding-inline-end')).toContain('--superui-input-end-width');
  });
});
