import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { ButtonGroup } from './ButtonGroup';
import { Button } from '../Button';

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('ButtonGroup — smoke', () => {
  it('renders without crashing', () => {
    render(
      <ButtonGroup>
        <Button>A</Button>
        <Button>B</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('ButtonGroup — rendering', () => {
  it('renders all child buttons', () => {
    render(
      <ButtonGroup>
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </ButtonGroup>,
    );
    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.getByText('Two')).toBeInTheDocument();
    expect(screen.getByText('Three')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    render(
      <ButtonGroup className="my-group">
        <Button>A</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toHaveClass('superui-button-group', 'my-group');
  });
});

/* ─── Mode prop ─────────────────────────────────────────────────────────────── */

describe('ButtonGroup — mode', () => {
  it('defaults to radio mode', () => {
    // Radio mode is default — just verify it renders without error
    render(
      <ButtonGroup selected={0}>
        <Button>A</Button>
        <Button>B</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toBeInTheDocument();
  });

  it('accepts checkbox mode', () => {
    render(
      <ButtonGroup mode="checkbox" selected={[0, 1]}>
        <Button>A</Button>
        <Button>B</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toBeInTheDocument();
  });
});

/* ─── Interactivity ─────────────────────────────────────────────────────────── */

describe('ButtonGroup — interactivity', () => {
  it('fires onChange with the clicked index', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ButtonGroup onChange={onChange}>
        <Button>A</Button>
        <Button>B</Button>
      </ButtonGroup>,
    );
    await user.click(screen.getByText('B'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.any(Object), 1);
  });

  it('does not fire onChange when disabled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onChange = vi.fn();
    render(
      <ButtonGroup onChange={onChange} disabled>
        <Button>A</Button>
        <Button>B</Button>
      </ButtonGroup>,
    );
    await user.click(screen.getByText('A'));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('ButtonGroup — a button with its own onClick', () => {
  it('calls that first, and then onChange', async () => {
    const calls: string[] = [];
    render(
      <ButtonGroup onChange={(_event, index) => calls.push(`group ${index}`)}>
        <Button>A</Button>
        <Button onClick={() => calls.push('button')}>B</Button>
      </ButtonGroup>,
    );
    await userEvent.click(screen.getByText('B'));
    expect(calls).toEqual(['button', 'group 1']);
  });

  it('calls it in a group without onChange', async () => {
    const onClick = vi.fn();
    render(<ButtonGroup><Button onClick={onClick}>A</Button></ButtonGroup>);
    await userEvent.click(screen.getByText('A'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not call onChange after preventDefault', async () => {
    const onChange = vi.fn();
    render(
      <ButtonGroup onChange={onChange}>
        <Button onClick={(event) => event.preventDefault()}>A</Button>
      </ButtonGroup>,
    );
    await userEvent.click(screen.getByText('A'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('calls neither when the button or the group is disabled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onClick = vi.fn();
    const onChange = vi.fn();
    render(
      <>
        <ButtonGroup onChange={onChange}><Button disabled onClick={onClick}>A</Button></ButtonGroup>
        <ButtonGroup onChange={onChange} disabled><Button onClick={onClick}>B</Button></ButtonGroup>
      </>,
    );
    await user.click(screen.getByText('A'));
    await user.click(screen.getByText('B'));
    expect(onClick).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
});

/* ─── Disabled ──────────────────────────────────────────────────────────────── */

describe('ButtonGroup — disabled', () => {
  it('applies the disabled class', () => {
    render(
      <ButtonGroup disabled>
        <Button>A</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toHaveClass('superui-button-group--disabled');
  });

  it('keeps a button disabled that is disabled itself', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onChange = vi.fn();
    render(
      <ButtonGroup onChange={onChange}>
        <Button>A</Button>
        <Button disabled>B</Button>
        <Button as="a" href="#c" disabled>C</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('button', { name: 'A' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'B' })).toBeDisabled();
    expect(screen.getByText('C').closest('a')).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByText('B'));
    await user.click(screen.getByText('C'));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByText('A'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.anything(), 0);
  });

  it('disables every button of a disabled group, whatever they say themselves', () => {
    render(
      <ButtonGroup disabled>
        <Button disabled={false}>A</Button>
        <Button>B</Button>
      </ButtonGroup>,
    );
    screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('ButtonGroup — a11y', () => {
  it('has role="group"', () => {
    render(
      <ButtonGroup>
        <Button>A</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toBeInTheDocument();
  });
});

/* ─── forwardRef ────────────────────────────────────────────────────────────── */

describe('ButtonGroup — forwardRef', () => {
  it('forwards ref to the root element', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <ButtonGroup ref={ref}>
        <Button>A</Button>
      </ButtonGroup>,
    );
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});

/* ─── Fragments ─────────────────────────────────────────────────────────────── */

describe('ButtonGroup — fragments', () => {
  const inFragments = (
    <>
      <Button>One</Button>
      <>
        <Button key="same">Two</Button>
      </>
      <>
        <Button key="same">Three</Button>
      </>
    </>
  );
  const pressed = () => screen.getAllByRole('button').map((b) => b.classList.contains('superui-button--selected'));

  it('counts each button in a fragment as its own option', async () => {
    const onChange = vi.fn();
    render(
      <ButtonGroup selected={1} onChange={onChange}>
        {inFragments}
      </ButtonGroup>
    );
    expect(pressed()).toEqual([false, true, false]);
    await userEvent.click(screen.getByRole('button', { name: 'Three' }));
    expect(onChange).toHaveBeenCalledWith(expect.anything(), 2);
  });

  it('disables the buttons in a fragment', () => {
    render(<ButtonGroup disabled>{inFragments}</ButtonGroup>);
    screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });

  it('still counts an empty place, as it does without a fragment', () => {
    render(
      <ButtonGroup selected={1}>
        {null}
        <Button>One</Button>
      </ButtonGroup>
    );
    expect(pressed()).toEqual([true]);
  });
});

/* ─── Overflow, names and states ─────────────────────────────────────────────── */

describe('ButtonGroup — when the buttons do not fit', () => {
  it.each([
    ['wrap', 'superui-button-group--wrap'],
    ['scroll', 'superui-scroll-row'],
  ] as const)('can %s', async (overflow, name) => {
    const { container } = render(
      <ButtonGroup overflow={overflow} aria-label="Team"><Button>Research</Button></ButtonGroup>
    );
    expect(screen.getByRole('group', { name: 'Team' })).toHaveClass(name);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('does neither unless asked', () => {
    render(<ButtonGroup><Button>Research</Button></ButtonGroup>);
    expect(screen.getByRole('group')).not.toHaveClass('superui-button-group--wrap', 'superui-scroll-row');
  });
});

describe('ButtonGroup — what is on', () => {
  const pressed = () => screen.getAllByRole('button').map((item) => item.getAttribute('aria-pressed'));
  const buttons = [<Button key="a">Research</Button>, <Button key="b">Billing</Button>];

  it('says which buttons are off as well', () => {
    const { rerender } = render(<ButtonGroup selected={1}>{buttons}</ButtonGroup>);
    expect(pressed()).toEqual(['false', 'true']);
    rerender(<ButtonGroup mode="checkbox" selected={[]}>{buttons}</ButtonGroup>);
    expect(pressed()).toEqual(['false', 'false']);
  });

  it('says nothing about it when the buttons are plain actions', () => {
    render(<ButtonGroup>{buttons}</ButtonGroup>);
    expect(pressed()).toEqual([null, null]);
  });
});
