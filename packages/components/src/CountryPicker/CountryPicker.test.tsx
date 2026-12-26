import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { FormControl, FormErrorMessage, FormLabel } from '../FormControl';
import { CountryPicker } from '.';

const field = () => screen.getByRole('combobox');
const names = () => screen.getAllByRole('option').map((row) => row.textContent);

describe('CountryPicker', () => {
  it('finds a country by its short name, and gives its code', async () => {
    const onChange = vi.fn();
    render(<CountryPicker aria-label="Country" onChange={onChange} />);
    await userEvent.type(field(), 'uk{ArrowDown}{Enter}');
    expect(onChange.mock.calls).toEqual([['GB']]);
    expect(field()).toHaveValue('United Kingdom');
    await userEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onChange).toHaveBeenLastCalledWith('');
    expect(field()).toHaveAttribute('placeholder', 'Choose a country');
  });

  it('shows only some countries, in another language, and still knows the English names', async () => {
    render(<CountryPicker aria-label="Land" locale="de" countries={['CH', 'DE', 'AT']} defaultValue="DE" />);
    expect(field()).toHaveValue('Deutschland');
    await userEvent.click(field());
    expect(names()).toEqual(['Deutschland', 'Österreich', 'Schweiz']);
    await userEvent.keyboard('switz');
    expect(names()).toEqual(['Schweiz']);
    await userEvent.clear(field());
    await userEvent.keyboard('43');
    expect(names()).toEqual(['No options']);
  });

  it('is kept by the app, and empties when the app takes the value away', () => {
    const { rerender } = render(<CountryPicker aria-label="Country" value="SE" />);
    expect(field()).toHaveValue('Sweden');
    rerender(<CountryPicker aria-label="Country" />);
    expect(field()).toHaveValue('');
  });

  it('works in a FormControl, and has no accessibility violations while open', async () => {
    const { container } = render(
      <FormControl id="c" required invalid>
        <FormLabel>Country</FormLabel>
        <CountryPicker name="country" countries={['SE', 'NO']} />
        <FormErrorMessage>Choose a country</FormErrorMessage>
      </FormControl>
    );
    expect(screen.getByRole('combobox', { name: /Country/ })).toBeInvalid();
    expect(field()).toBeRequired();
    await userEvent.click(field());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders on a server', () => {
    expect(renderToString(<CountryPicker aria-label="Country" defaultValue="SE" />)).toContain('Sweden');
  });
});

it('has every country again after half a search', async () => {
  render(<><CountryPicker aria-label="Country" locale="en" /><button type="button">Next</button></>);
  await userEvent.type(screen.getByRole('combobox'), 'Franc');
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('combobox')).toHaveValue('');
  await userEvent.click(screen.getByRole('combobox'));
  expect(screen.getByRole('option', { name: 'Germany' })).toBeInTheDocument();
});
