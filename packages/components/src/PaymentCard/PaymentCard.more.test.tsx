import React, { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { readSource } from '../test-utils/cascade';
import { FieldGroup, FormControl, FormErrorMessage, FormLabel, PaymentCard, PaymentCardCode, PaymentCardExpiry, getCardType } from '..';

const field = () => screen.getByRole('textbox') as HTMLInputElement;

describe('PaymentCard', () => {
  it.each([
    ['', 'unknown'], ['4', 'visa'], ['55', 'mastercard'], ['2221', 'mastercard'], ['2720', 'mastercard'],
    ['2220', 'unknown'], ['2721', 'unknown'], ['34', 'amex'], ['36', 'diners'], ['65', 'discover'], ['62', 'unionpay'],
    ['3', 'amex'], ['6', 'discover'], ['5', 'mastercard'], ['300', 'diners'], ['306', 'unknown'], ['3095', 'diners'], ['3527', 'unknown'],
    ['3528', 'jcb'], ['3589', 'jcb'], ['50', 'maestro'], ['6759', 'maestro'], ['401177', 'visa'], ['401178', 'elo'], ['50670', 'maestro'],
    ['506700', 'elo'], ['650035', 'elo'], ['650034', 'discover'], ['1', 'uatp'], ['9', 'unknown'],
  ])('knows %s as %s', (digits, type) => {
    expect(getCardType(digits)).toBe(type);
  });

  it('works on its own, keeps the cursor, and clears', async () => {
    const onChange = vi.fn();
    render(<PaymentCard clearable onChange={onChange} />);
    await userEvent.type(field(), '4111 1111-11');
    expect(field()).toHaveValue('4111 1111 11');
    expect(onChange).toHaveBeenLastCalledWith('4111111111');
    field().setSelectionRange(2, 2);
    await userEvent.keyboard('9');
    expect(field()).toHaveValue('4191 1111 111');
    expect(field().selectionStart).toBe(3);
    await userEvent.click(screen.getByRole('button', { name: 'Clear card number' }));
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('groups an Amex number in its own way', () => {
    render(<PaymentCard value="378282246310005" readOnly />);
    expect(field()).toHaveValue('3782 822463 10005');
    expect(field()).toHaveAttribute('readonly');
  });

  it('says that it is being checked', () => {
    render(<PaymentCard value="4" loading />);
    expect(field()).toHaveAccessibleDescription('Visa Loading');
  });

  it('never writes card data to the console or into a form', () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((name) => vi.spyOn(console, name));
    const { container } = render(
      <form>
        <PaymentCard defaultValue="4111111111111111" />
        <PaymentCardExpiry defaultValue="1228" />
        <PaymentCardCode defaultValue="123" />
      </form>
    );
    spies.forEach((spy) => {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
    expect(Array.from(new FormData(container.querySelector('form') as HTMLFormElement))).toEqual([]);
  });
});

describe('PaymentCardExpiry', () => {
  it.each([
    ['1228', '12/28', '1228'],
    ['528', '05/28', '0528'],
    ['1/28', '01/28', '0128'],
    ['12/2028', '12/28', '1228'],
    ['05/28', '05/28', '0528'],
  ])('reads %s as %s', async (typed, shown, value) => {
    const onChange = vi.fn();
    render(<PaymentCardExpiry onChange={onChange} />);
    await userEvent.type(field(), typed);
    expect(field()).toHaveValue(shown);
    expect(onChange).toHaveBeenLastCalledWith(value);
  });

  it.each([['12/2028'], ['12 / 28'], ['2028-12']])('reads %s from the browser', (text) => {
    render(<PaymentCardExpiry />);
    fireEvent.change(field(), { target: { value: text } });
    expect(field()).toHaveValue('12/28');
  });

  it('can be typed back to empty', async () => {
    const App = () => {
      const [value, setValue] = useState('0528');
      return <PaymentCardExpiry value={value} onChange={setValue} />;
    };
    render(<App />);
    await userEvent.type(field(), '{Backspace>5}');
    expect(field()).toHaveValue('');
  });

  it('has a name, a fill hint and a hint about the format', () => {
    render(<PaymentCardExpiry />);
    expect(field()).toHaveAccessibleName('Expiry date');
    expect(field()).toHaveAttribute('autocomplete', 'cc-exp');
    expect(field()).toHaveAttribute('inputmode', 'numeric');
    expect(field()).toHaveAttribute('placeholder', 'MM/YY');
  });
});

describe('PaymentCardCode', () => {
  it.each([['visa', '123'], ['diners', '123'], ['jcb', '123'], ['unionpay', '123'], ['maestro', '123'], ['elo', '123'], ['uatp', '123'], ['amex', '1234'], [undefined, '1234']] as const)('%s takes %s', async (cardType, value) => {
    render(<PaymentCardCode cardType={cardType} />);
    await userEvent.type(field(), '12345');
    expect(field()).toHaveValue(value);
    expect(field()).toHaveAttribute('autocomplete', 'cc-csc');
    expect(field()).toHaveAccessibleName('Security code');
  });

  it('forwards the ref and shows an error', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<PaymentCardCode ref={ref} error className="mine" />);
    expect(ref.current).toBe(field());
    expect(field()).toBeInvalid();
    expect(document.querySelector('.mine')).toBeInTheDocument();
  });
});

describe('Card fields together', () => {
  it('share one label, state and message', async () => {
    const view = (
      <FormControl id="card" invalid required>
        <FormLabel>Card</FormLabel>
        <FieldGroup>
          <PaymentCard />
          <PaymentCardExpiry />
          <PaymentCardCode />
        </FieldGroup>
        <FormErrorMessage>The bank said no.</FormErrorMessage>
      </FormControl>
    );
    const { container } = render(<StrictMode>{view}</StrictMode>);
    const [number, expiry, code] = screen.getAllByRole('textbox');
    expect(number).toHaveAccessibleName(/^Card/);
    expect(expiry).toHaveAccessibleName('Expiry date');
    expect(code).toHaveAccessibleName('Security code');
    [number, expiry, code].forEach((input) => {
      expect(input).toBeInvalid();
      expect(input).toBeRequired();
      expect(input).toHaveAccessibleDescription('The bank said no.');
    });
    expect(container.querySelectorAll('#card')).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(view)).toContain('cc-csc');
  });

  it('take their name from a FormLabel of their own', () => {
    render(
      <>
        <FormControl id="number"><FormLabel>Number</FormLabel><PaymentCard /></FormControl>
        <FormControl id="expires"><FormLabel>Expires</FormLabel><PaymentCardExpiry /></FormControl>
      </>
    );
    const [number, expiry] = screen.getAllByRole('textbox');
    expect(number).toHaveAccessibleName(/^Number/);
    expect(expiry).toHaveAccessibleName(/^Expires/);
  });
});

describe('PaymentCardExpiry and PaymentCardCode', () => {
  it.each([
    ['PaymentCardExpiry', <PaymentCardExpiry key="e" defaultValue="0528" />, 'Expiry date', '05/28'],
    ['PaymentCardCode', <PaymentCardCode key="c" cardType="amex" defaultValue="1234" />, 'Security code', '1234'],
  ])('draws %s on a server, and takes over from it', (_, view, name, value) => {
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = renderToString(view);
    const input = container.querySelector('input') as HTMLInputElement;
    expect(input).toHaveValue(value);
    expect(input).toHaveAccessibleName(name);
    const onRecoverableError = vi.fn();
    const { unmount } = render(view, { container, hydrate: true, onRecoverableError });
    expect(container.querySelector('input')).toBe(input);
    expect(onRecoverableError).not.toHaveBeenCalled();
    unmount();
    container.remove();
  });

  it.each(['PaymentCardExpiry', 'PaymentCardCode'])('lists every prop in the manifest of %s', (name) => {
    const propsOf = (path: string) => Object.keys(JSON.parse(readSource(path)).props);
    /* They pass their props to the same Input. */
    const shared = propsOf('PaymentCard/PaymentCard.manifest.json').concat('leftElement', 'rightElement');
    expect(propsOf(`${name}/${name}.manifest.json`)).toEqual(expect.arrayContaining(shared));
  });
});

describe('PaymentCard — brands from around the world', () => {
  it.each([
    ['30569309025904', '3056 930902 5904', 'Diners'],
    ['3530111333300000', '3530 1113 3330 0000', 'JCB'],
    ['6200000000000005', '6200 0000 0000 0005', 'UnionPay'],
    ['6205500000000000004', '6205 5000 0000 0000 004', 'UnionPay'],
    ['675964982643', '6759 6498 2643', 'Maestro'],
    ['6759649826438453000', '6759 6498 2643 8453 000', 'Maestro'],
    ['5066991111111118', '5066 9911 1111 1118', 'Elo'],
    ['135410014004955', '1354 10014 004955', 'UATP'],
  ])('groups %s as on the card', async (digits, written, name) => {
    const onChange = vi.fn();
    const { container } = render(<PaymentCard onChange={onChange} />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, `${digits}99999999`.slice(0, name === 'Maestro' && digits.length < 16 ? digits.length : undefined));
    expect((field as HTMLInputElement).value.startsWith(written)).toBe(true);
    expect(container.querySelector('.superui-payment-card__indicator')).toHaveTextContent(name);
    const lengths: Record<string, number> = { Diners: 14, UATP: 15, UnionPay: 19, Maestro: 19 };
    const most = lengths[name] ?? 16;
    expect(onChange.mock.lastCall?.[0].length).toBe(digits.length < 14 ? digits.length : most);
  });

  it('takes other short names', () => {
    render(<PaymentCard value="3530111333300000" labels={{ brands: { jcb: 'J' } }} />);
    expect(screen.getByText('J')).toBeInTheDocument();
  });

  it('says the full name to screen readers, on the field and when it changes', async () => {
    const { container } = render(<><PaymentCard aria-describedby="hint" /><p id="hint">No spaces</p></>);
    const field = screen.getByRole('textbox');
    expect(field).toHaveAccessibleDescription('No spaces');
    await userEvent.type(field, '34');
    expect(container.querySelector('.superui-payment-card__indicator')).toHaveTextContent('Amex');
    expect(field).toHaveAccessibleDescription('American Express No spaces');
    await waitFor(() => expect(document.querySelector('.superui-announcer')).toHaveTextContent('American Express'));
  });

  it('can translate the full name', () => {
    render(<PaymentCard defaultValue="620000" labels={{ brandNames: { unionpay: 'Yinlian' } }} />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Yinlian');
  });
});

it('takes 19 digits of a card it does not know', async () => {
  const onChange = vi.fn();
  render(<PaymentCard onChange={onChange} />);
  await userEvent.type(screen.getByRole('textbox'), '9000 0000 0000 0000 123');
  expect(onChange).toHaveBeenLastCalledWith('9000000000000000123');
});
