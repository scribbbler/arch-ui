import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Checkbox } from '../Checkbox';
import { Radio } from '../Radio';
import { RadioGroup } from '../RadioGroup';
import { Toggle } from '../Toggle';
import { List, ListItem, ListItemLabel } from './List';

function PaperRow({ disabled }: { disabled?: boolean }) {
  const [checked, setChecked] = useState(false);
  return (
    <ListItem disabled={disabled} control={<Checkbox checked={checked} onChange={(e) => setChecked(e.target.checked)} />}>
      <ListItemLabel description="2 boxes">Paper</ListItemLabel>
    </ListItem>
  );
}

describe('ListItem as a link', () => {
  it('has one link, named by the row, and leaves other controls alone', () => {
    render(
      <List>
        <ListItem href="/room" target="_blank" endEnhancer={<button type="button">Reserve</button>}>
          Meeting room
        </ListItem>
      </List>
    );
    const link = screen.getByRole('link', { name: 'Meeting room' });
    expect(link).toHaveAttribute('href', '/room');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).not.toContainElement(screen.getByRole('button', { name: 'Reserve' }));
    expect(screen.getByRole('listitem')).toContainElement(link);
  });

  it('can use the link of a router', () => {
    const RouterLink = ({ href, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a href={`/app${href}`} {...rest} />
    );
    render(<List><ListItem href="/room" linkComponent={RouterLink}>Room</ListItem></List>);
    expect(screen.getByRole('link', { name: 'Room' })).toHaveAttribute('href', '/app/room');
  });

  it('still takes linkAs, and linkComponent wins', () => {
    const Old = (props: React.ComponentProps<'a'>) => <a data-link="old" {...props} />;
    const New = (props: React.ComponentProps<'a'>) => <a data-link="new" {...props} />;
    const { rerender } = render(<List><ListItem href="/room" linkAs={Old}>Room</ListItem></List>);
    expect(screen.getByRole('link')).toHaveAttribute('data-link', 'old');
    rerender(<List><ListItem href="/room" linkAs={Old} linkComponent={New}>Room</ListItem></List>);
    expect(screen.getByRole('link')).toHaveAttribute('data-link', 'new');
  });

  it('has no address when disabled, but can still be found with Tab', async () => {
    const onClick = vi.fn();
    render(<List><ListItem href="/room" disabled onClick={onClick}>Room</ListItem></List>);
    const link = screen.getByRole('link', { name: 'Room' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    expect(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disables a row that is a button', async () => {
    const onClick = vi.fn();
    render(<List><ListItem disabled onClick={onClick}>Room</ListItem></List>);
    expect(screen.getByRole('button', { name: 'Room' })).toBeDisabled();
    await userEvent.click(screen.getByText('Room'));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('ListItem with a control', () => {
  it('turns on once from the words, the control and Space', async () => {
    render(<List><PaperRow /></List>);
    const box = screen.getByRole('checkbox', { name: 'Paper 2 boxes' });
    await userEvent.click(screen.getByText('Paper'));
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(box).not.toBeChecked();
    box.focus();
    await userEvent.keyboard(' ');
    expect(box).toBeChecked();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('keeps an id of the control', () => {
    render(<List><ListItem control={<Toggle id="mine" checked onChange={() => {}} />}>Remind me</ListItem></List>);
    expect(screen.getByRole('switch', { name: 'Remind me' })).toHaveAttribute('id', 'mine');
  });

  it('works in a radio group', async () => {
    const onChange = vi.fn();
    const Day = ({ children }: { children: React.ReactNode }) => {
      const [value, setValue] = useState('friday');
      return (
        <RadioGroup legend="Day" name="day" value={value} onChange={(next) => { setValue(next); onChange(next); }}>
          {children}
        </RadioGroup>
      );
    };
    render(
      <Day>
        <List>
          <ListItem control={<Radio value="friday" />}>Friday</ListItem>
          <ListItem control={<Radio value="sunday" />}>Sunday</ListItem>
        </List>
      </Day>
    );
    await userEvent.click(screen.getByText('Sunday'));
    expect(screen.getByRole('radio', { name: 'Sunday' })).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('disables the control with the row, and the row with the control', async () => {
    const { container } = render(
      <List>
        <PaperRow disabled />
        <ListItem control={<Checkbox checked={false} disabled />}>Pens</ListItem>
      </List>
    );
    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeDisabled());
    expect(container.querySelectorAll('.superui-list-item--disabled')).toHaveLength(2);
    await userEvent.click(screen.getByText('Paper'));
    expect(screen.getByRole('checkbox', { name: 'Paper 2 boxes' })).not.toBeChecked();
  });

  it('puts the control first when asked', () => {
    render(<List><ListItem controlPlacement="start" control={<Checkbox checked={false} />}>Paper</ListItem></List>);
    expect(screen.getByRole('listitem').firstElementChild).toHaveClass('superui-list-item__control');
  });
});

describe('List while loading', () => {
  it('says it once and hides the placeholders', () => {
    render(<List isLoading loadingRows={4}>Not yet</List>);
    expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('listitem')).toHaveTextContent('Loading');
    expect(screen.getAllByRole('listitem', { hidden: true })).toHaveLength(4);
    expect(screen.queryByText('Not yet')).toBeNull();
  });

  it('takes other words, for the list and for one row', () => {
    render(
      <>
        <List isLoading loadingRows={1} labels={{ loading: 'Dateien laden' }}>{null}</List>
        <List><ListItem isLoading labels={{ loading: 'Noch einer' }}>{null}</ListItem></List>
      </>
    );
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Dateien laden', 'Noch einer']);
  });
});

describe('ListItem rows in general', () => {
  const all = (
    <>
      <List>
        <ListItem href="/a" endEnhancer={<button type="button">Hide</button>}>Link</ListItem>
        <ListItem href="/b" disabled>Off</ListItem>
        <PaperRow />
      </List>
      <List isLoading>{null}</List>
    </>
  );
  it('passes axe', async () => {
    const { container } = render(all);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('renders on a server', () => {
    expect(renderToString(all)).toContain('href="/a"');
  });
});
