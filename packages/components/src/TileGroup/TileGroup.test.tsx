import React, { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { FormControl, FormErrorMessage, Tile, TileGroup } from '..';

const tiles = (
  <>
    <Tile value="basic" label="Basic" description="For one person" />
    <Tile value="team" label="Team" />
    <Tile value="business" label="Business" disabled />
    <Tile value="school" label="School" />
  </>
);
const radio = (name: RegExp) => screen.getByRole('radio', { name });
const box = (name: RegExp) => screen.getByRole('checkbox', { name });

describe('TileGroup: pick one', () => {
  it('uses real radios with one name', async () => {
    const onChange = vi.fn();
    render(<TileGroup legend="Plan" onChange={onChange}>{tiles}</TileGroup>);
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument();
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(new Set(radios.map((input) => input.name)).size).toBe(1);
    await userEvent.click(screen.getByText('For one person'));
    expect(onChange).toHaveBeenLastCalledWith('basic');
    expect(radio(/Basic/)).toBeChecked();
    await userEvent.click(screen.getByText('Business'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('moves with the arrow keys', async () => {
    render(<TileGroup legend="Plan" defaultValue="team">{tiles}</TileGroup>);
    await userEvent.tab();
    expect(radio(/Team/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(radio(/School/)).toBeChecked();
    expect(radio(/School/)).toHaveFocus();
  });

  it('follows the value of the app', async () => {
    render(<TileGroup legend="Plan" value="team">{tiles}</TileGroup>);
    await userEvent.click(radio(/Basic/));
    expect(radio(/Team/)).toBeChecked();
  });

  it('says what is wrong', async () => {
    const { container } = render(
      <TileGroup legend="Plan" required errorMessage="Pick a plan.">{tiles}</TileGroup>
    );
    const group = screen.getByRole('radiogroup');
    expect(group).toBeInvalid();
    expect(group).toBeRequired();
    expect(group).toHaveAccessibleDescription('Pick a plan.');
    expect(screen.getByRole('alert')).toHaveTextContent('Pick a plan.');
    expect(radio(/Basic/)).toBeRequired();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('TileGroup: pick several', () => {
  it('uses real checkboxes, and sends them with a form', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <TileGroup legend="Plans" multiple name="plan" defaultValue={['team']} onChange={onChange}>
          {tiles}
        </TileGroup>
      </form>
    );
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(['team', 'basic']);
    expect(box(/Basic/)).toBeChecked();
    expect(new FormData(container.querySelector('form') as HTMLFormElement).getAll('plan')).toEqual(['basic', 'team']);
    await userEvent.click(box(/Team/));
    expect(onChange).toHaveBeenLastCalledWith(['basic']);
  });

  it('is disabled and invalid with the FormControl around it, and passes axe', async () => {
    const view = (
      <FormControl id="plans" disabled invalid>
        <TileGroup legend="Plans" multiple>{tiles}</TileGroup>
        <FormErrorMessage>Pick at least one.</FormErrorMessage>
      </FormControl>
    );
    const { container } = render(<StrictMode>{view}</StrictMode>);
    screen.getAllByRole('checkbox').forEach((input) => {
      expect(input).toBeDisabled();
      expect(input).toBeInvalid();
    });
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Pick at least one.');
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(view)).toContain('Basic');
  });

  it('forwards the ref and the class', () => {
    const ref = React.createRef<HTMLFieldSetElement>();
    render(<TileGroup ref={ref} className="mine" legend="A" />);
    expect(ref.current).toHaveClass('superui-tile-group', 'mine');
  });
});

describe('Tile: actions', () => {
  it('is a link with href', async () => {
    const { rerender } = render(<Tile href="#plans" label="All plans" />);
    expect(screen.getByRole('link', { name: 'All plans' })).toHaveAttribute('href', '#plans');
    rerender(<Tile href="#plans" label="All plans" disabled />);
    expect(screen.getByRole('link')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link')).not.toHaveAttribute('href');
  });

  it('is a button with onClick, and waits while loading', async () => {
    const onClick = vi.fn();
    const App = () => {
      const [loading, setLoading] = useState(false);
      return <Tile label="Book" loading={loading} onClick={() => { onClick(); setLoading(true); }} />;
    };
    const { container } = render(<App />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Book Loading' })).toHaveFocus();
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('does not change a loading choice', async () => {
    const onChange = vi.fn();
    render(<TileGroup legend="A" onChange={onChange}><Tile value="a" label="One" loading /></TileGroup>);
    await userEvent.click(screen.getByRole('radio'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio')).not.toBeChecked();
  });
});
