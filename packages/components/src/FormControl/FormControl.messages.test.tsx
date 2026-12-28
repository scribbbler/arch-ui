import React, { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Button } from '../Button';
import { Input } from '../Input';
import { PhoneInput } from '../PhoneInput';
import { Select } from '../Select';
import { Textarea } from '../Textarea';
import {
  FieldGroup,
  FormControl,
  FormCounter,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  FormSuccessMessage,
} from '.';

const announced = () =>
  Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);

describe('FormLabel', () => {
  it('says that a field is optional or read-only', () => {
    render(
      <>
        <FormControl optional><FormLabel>Nickname</FormLabel><Input /></FormControl>
        <FormControl readOnly><FormLabel>Member number</FormLabel><Input /></FormControl>
      </>
    );
    expect(screen.getByLabelText('Nickname (optional)')).not.toBeRequired();
    expect(screen.getByLabelText('Member number (read only)')).toHaveAttribute('readonly');
  });

  it('takes other words', () => {
    render(
      <FormControl optional labels={{ optional: '(valgfrit)' }}>
        <FormLabel>Navn</FormLabel>
        <Input />
      </FormControl>
    );
    expect(screen.getByLabelText('Navn (valgfrit)')).toBeInTheDocument();
  });

  it('is never required and optional at once', () => {
    render(<FormControl required optional><FormLabel>Name</FormLabel><Input /></FormControl>);
    expect(screen.getByLabelText('Name')).toBeRequired();
  });

  it('keeps what is at the end out of the name', () => {
    render(
      <FormControl>
        <FormLabel endContent={<a href="/reset">Forgot it?</a>}>Password</FormLabel>
        <Input type="password" />
      </FormControl>
    );
    expect(screen.getByLabelText('Password')).toHaveAccessibleName('Password');
    expect(screen.getByRole('link', { name: 'Forgot it?' })).toBeInTheDocument();
  });
});

describe('FormCounter and FormSuccessMessage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
  });
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  function Bio({ start = '' }) {
    const [bio, setBio] = useState(start);
    return (
      <FormControl invalid={bio.length > 20}>
        <FormLabel>About you</FormLabel>
        <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
        <FormHelperText>Shown on your page.</FormHelperText>
        <FormCounter count={bio.length} max={20} />
      </FormControl>
    );
  }

  it('counts, and describes the field', () => {
    render(<StrictMode><Bio start="Writer" /></StrictMode>);
    expect(screen.getByText('6/20')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByLabelText('About you')).toHaveAccessibleDescription(
      'Shown on your page. 14 characters left'
    );
  });

  it('says how many are left only when there are few, after a pause', () => {
    render(<Bio />);
    const field = screen.getByLabelText('About you');
    fireEvent.change(field, { target: { value: 'Ten letter' } });
    wait(2000);
    expect(announced()).toEqual([]);
    fireEvent.change(field, { target: { value: 'x'.repeat(18) } });
    wait(500);
    fireEvent.change(field, { target: { value: 'x'.repeat(19) } });
    wait(1100);
    expect(announced()).toEqual(['1 character left']);
  });

  it('says how much is too many', () => {
    render(<Bio start={'x'.repeat(22)} />);
    expect(screen.getByText('22/20').parentElement).toHaveClass('superui-form-counter--over');
    expect(screen.getByLabelText('About you')).toHaveAccessibleDescription(/2 characters too many$/);
    expect(screen.getByLabelText('About you')).toBeInvalid();
  });

  it('shows and says success when it comes', () => {
    const show = (positive: boolean, invalid = false) => (
      <FormControl positive={positive} invalid={invalid}>
        <FormLabel>Team name</FormLabel>
        <Input />
        <FormSuccessMessage>That name is free.</FormSuccessMessage>
        <FormErrorMessage>That name is taken.</FormErrorMessage>
      </FormControl>
    );
    const { rerender } = render(show(false));
    expect(screen.queryByText('That name is free.')).not.toBeInTheDocument();
    rerender(show(true));
    wait(200);
    expect(announced()).toEqual(['That name is free.']);
    const field = screen.getByLabelText('Team name');
    expect(field).toHaveClass('superui-input--positive');
    expect(field).toHaveAccessibleDescription('That name is free.');

    rerender(show(true, true));
    expect(document.querySelector('.superui-form-success-message')).toBeNull();
    expect(field).toHaveAccessibleDescription('That name is taken.');
    expect(field).not.toHaveClass('superui-input--positive');
  });

  it('does not announce success that was there from the start', () => {
    render(<FormControl positive><FormSuccessMessage>Fine</FormSuccessMessage></FormControl>);
    wait(500);
    expect(announced()).toEqual([]);
  });
});

describe('FieldGroup', () => {
  const weight = (
    <FormControl id="weight" invalid>
      <FormLabel>Weight</FormLabel>
      <FieldGroup>
        <Input inputMode="decimal" />
        <Select aria-label="Unit"><option>kg</option><option>lb</option></Select>
        <Button kind="secondary">Weigh</Button>
      </FieldGroup>
      <FormErrorMessage>Enter a number.</FormErrorMessage>
    </FormControl>
  );

  it('gives the label to one field and the name of the group', () => {
    const { container } = render(weight);
    expect(screen.getByRole('group', { name: 'Weight' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Weight' })).toHaveAttribute('id', 'weight');
    expect(screen.getByRole('combobox', { name: 'Unit' })).not.toHaveAttribute('id');
    expect(container.querySelectorAll('[id="weight"]')).toHaveLength(1);
    expect(screen.getByRole('combobox', { name: 'Unit' })).toHaveAccessibleDescription('Enter a number.');
  });

  it('has no role without a name, and takes one of its own', () => {
    const { rerender } = render(<FieldGroup><Input aria-label="Link" /></FieldGroup>);
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    rerender(<FieldGroup aria-label="Share"><Input aria-label="Link" /></FieldGroup>);
    expect(screen.getByRole('group', { name: 'Share' })).toBeInTheDocument();
  });

  it('passes axe and renders on a server', async () => {
    const { container } = render(weight);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(weight)).toContain('superui-field-group');
  });
});

describe('fields in a FormControl', () => {
  const fields = {
    Input: <Input />,
    Textarea: <Textarea />,
    Select: <Select><option>A</option></Select>,
    PhoneInput: <PhoneInput />,
  };

  it.each(Object.entries(fields))('%s takes everything from it', async (_name, field) => {
    const { container, rerender } = render(
      <FormControl id="f" required invalid>
        <FormLabel>Field</FormLabel>
        {field}
        <FormErrorMessage>Wrong</FormErrorMessage>
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    );
    const input = container.querySelector('#f') as HTMLElement;
    expect(input).toHaveAccessibleName('Field');
    expect(input).toHaveAccessibleDescription('Wrong Help');
    expect(input).toBeRequired();
    expect(input).toBeInvalid();
    expect(await axe(container)).toHaveNoViolations();
    rerender(<FormControl id="f" disabled>{field}</FormControl>);
    expect(container.querySelector('#f')).toBeDisabled();
  });
});
