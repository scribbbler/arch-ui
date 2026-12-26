import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Dialog } from '../Dialog';
import { FormControl, FormHelperText, FormLabel } from '../FormControl/index';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { PhoneInput } from './PhoneInput';

const button = () => screen.getByRole('button', { name: /Country code/ });
const number = () => screen.getByLabelText('Phone number');
const search = () => screen.getByRole('combobox', { name: 'Search country or code' });
const menu = () => screen.queryByRole('dialog', { name: 'Choose a country' });
const rows = () => screen.queryAllByRole('option').map((row) => row.textContent);
const activeRow = () => {
  const id = search().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id)?.textContent : null;
};

const openMenu = async (field: React.ReactNode = <PhoneInput />) => {
  const user = userEvent.setup();
  const view = render(<>{field}</>);
  await user.click(button());
  return { user, ...view };
};

describe('Country menu — opening', () => {
  it('opens on the chosen country, with focus in the search field', async () => {
    await openMenu(<PhoneInput defaultCountry="IN" />);
    expect(menu()).toBeInTheDocument();
    expect(search()).toHaveFocus();
    expect(activeRow()).toBe('India +91');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('India +91');
    expect(rows()).toHaveLength(243);
  });

  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])('opens with "%s"', async (key) => {
    const user = userEvent.setup();
    render(<PhoneInput />);
    await user.tab();
    expect(button()).toHaveFocus();
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(key);
    expect(menu()).toBeInTheDocument();
    expect(search()).toHaveFocus();
  });

  it('does not open when disabled, and closes when that happens later', async () => {
    const { rerender } = await openMenu();
    rerender(<PhoneInput disabled />);
    expect(menu()).not.toBeInTheDocument();
    fireEvent.click(button());
    expect(menu()).not.toBeInTheDocument();
  });
});

describe('Country menu — keyboard', () => {
  it('moves with the arrows, Home and End, and stops at both ends', async () => {
    const { user } = await openMenu();
    await user.keyboard('{Home}');
    expect(activeRow()).toBe('Afghanistan +93');
    await user.keyboard('{ArrowUp}');
    expect(activeRow()).toBe('Afghanistan +93');
    await user.keyboard('{ArrowDown}');
    expect(activeRow()).toBe('Åland Islands +358');
    await user.keyboard('{End}{ArrowDown}');
    expect(activeRow()).toBe('Zimbabwe +263');
    expect(search()).toHaveFocus();
  });

  it('searches while you type, and Enter chooses the first match', async () => {
    const onCountryChange = vi.fn();
    const { user } = await openMenu(<PhoneInput onCountryChange={onCountryChange} />);
    await user.keyboard('united k');
    expect(rows()).toEqual(['United Kingdom +44']);
    await user.keyboard('{Enter}');
    expect(onCountryChange).toHaveBeenCalledExactlyOnceWith('GB');
    expect(menu()).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
    expect(button()).toHaveTextContent('+44');
  });

  it('searches by dial code too', async () => {
    const { user } = await openMenu();
    await user.keyboard('+81');
    expect(rows()).toEqual(['Japan +81']);
  });

  it.each(['US', 'CA'])('keeps %s when you search for its own dial code', async (country) => {
    const onCountryChange = vi.fn();
    const { user } = await openMenu(<PhoneInput defaultCountry={country} onCountryChange={onCountryChange} />);
    await user.keyboard('+1{Enter}');
    expect(menu()).not.toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
    expect(button()).toHaveAccessibleName(`Country code ${country} +1`);
  });

  it('closes with Escape, changes nothing, and gives focus back', async () => {
    const onCountryChange = vi.fn();
    const { user } = await openMenu(<PhoneInput onCountryChange={onCountryChange} />);
    await user.keyboard('{ArrowUp}{Escape}');
    expect(menu()).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('closes with Tab and moves on from the button, or back to it', async () => {
    const { user } = await openMenu();
    /* False means that the browser doesn't move focus itself. */
    expect(fireEvent.keyDown(search(), { key: 'Tab' })).toBe(true);
    expect(menu()).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
    await user.tab();
    expect(number()).toHaveFocus();
    await user.click(button());
    expect(fireEvent.keyDown(search(), { key: 'Tab', shiftKey: true })).toBe(false);
    expect(menu()).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
  });

  it('never sends a form around it with Enter', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { user } = await openMenu(<form onSubmit={onSubmit}><PhoneInput /><button>Send</button></form>);
    await user.keyboard('zzz{Enter}');
    expect(menu()).toBeInTheDocument();
    await user.clear(search());
    await user.keyboard('spain{Enter}');
    expect(button()).toHaveTextContent('+34');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('closes alone with Escape inside a dialog', async () => {
    const onClose = vi.fn();
    const { user } = await openMenu(
      <Dialog isOpen onClose={onClose} onConfirm={() => undefined} title="Phone">
        <PhoneInput />
      </Dialog>
    );
    await user.keyboard('{Escape}');
    expect(menu()).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('Country menu — pointer', () => {
  it('chooses the country you click', async () => {
    const { user } = await openMenu();
    await user.click(screen.getByRole('option', { name: 'Albania +355' }));
    expect(button()).toHaveTextContent('+355');
    expect(button()).toHaveFocus();
  });

  it('closes when you click the button again, or anything outside', async () => {
    const { user } = await openMenu();
    await user.click(button());
    expect(menu()).not.toBeInTheDocument();
    await user.click(button());
    await user.click(number());
    expect(menu()).not.toBeInTheDocument();
    expect(number()).toHaveFocus();
  });
});

describe('Country menu — nothing found', () => {
  it('says so, in a place that is announced', async () => {
    const { user } = await openMenu();
    const message = within(menu() as HTMLElement).getByRole('status');
    expect(message).toBeEmptyDOMElement();
    await user.keyboard('zzz');
    expect(message).toHaveTextContent('No countries found');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(search()).toHaveAttribute('aria-expanded', 'false');
    expect(search()).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{ArrowDown}{End}{Enter}{Backspace}{Backspace}');
    expect(activeRow()).toBeTruthy();
  });

  it('uses your own labels', async () => {
    const user = userEvent.setup();
    render(<PhoneInput labels={{ searchCountries: 'Land suchen', noCountries: 'Nichts gefunden' }} />);
    await user.click(button());
    await user.type(screen.getByRole('combobox', { name: 'Land suchen' }), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('Nichts gefunden');
  });
});

describe('PhoneInput — who keeps the values', () => {
  it('keeps the number and the country itself without props for them', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<PhoneInput defaultCountry="FR" defaultValue="12" onChange={onChange} />);
    await user.type(number(), '3 4');
    expect(number()).toHaveValue('1234');
    expect(onChange).toHaveBeenLastCalledWith('1234');
    await user.click(button());
    await user.keyboard('germany{Enter}');
    expect(button()).toHaveTextContent('+49');
    expect(number()).toHaveValue('1234');
  });

  it('works with values from outside, and keeps the number when the country changes', async () => {
    function Controlled() {
      const [value, setValue] = useState('555');
      const [country, setCountry] = useState('US');
      return <PhoneInput value={value} onChange={setValue} country={country} onCountryChange={setCountry} />;
    }
    const { user } = await openMenu(<Controlled />);
    await user.keyboard('india{Enter}');
    expect(button()).toHaveTextContent('+91');
    expect(number()).toHaveValue('555');
    await user.type(number(), '1');
    expect(number()).toHaveValue('5551');
  });

  it('leaves the country alone if you pass one and never change it', async () => {
    const onCountryChange = vi.fn();
    const { user } = await openMenu(<PhoneInput country="US" onCountryChange={onCountryChange} />);
    await user.keyboard('india{Enter}');
    expect(onCountryChange).toHaveBeenCalledExactlyOnceWith('IN');
    expect(button()).toHaveTextContent('+1');
  });

  it('clears the field when a parent takes its values away', async () => {
    const user = userEvent.setup();
    function Resettable() {
      const [value, setValue] = useState<string | undefined>();
      const [country, setCountry] = useState<string | undefined>();
      return (
        <>
          <PhoneInput value={value} onChange={setValue} country={country} onCountryChange={setCountry} />
          <button onClick={() => { setValue(undefined); setCountry(undefined); }}>Reset</button>
        </>
      );
    }
    render(<Resettable />);
    for (const text of ['123', '45']) {
      await user.type(number(), text);
      expect(number()).toHaveValue(text);
      await user.click(button());
      await user.keyboard('india{Enter}');
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(number()).toHaveValue('');
      expect(button()).toHaveTextContent('+1');
    }
  });

  it('keeps what was typed when it renders again without values', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<PhoneInput />);
    await user.type(number(), '123');
    rerender(<PhoneInput error />);
    expect(number()).toHaveValue('123');
  });

  it('does not report a country that was already chosen', async () => {
    const onCountryChange = vi.fn();
    const { user } = await openMenu(<PhoneInput onCountryChange={onCountryChange} />);
    await user.keyboard('{Enter}');
    expect(menu()).not.toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });
});

describe('Country menu — accessibility', () => {
  it('links the button, the search field and the list', async () => {
    await openMenu();
    expect(button()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(button()).toHaveAttribute('aria-controls', menu()?.id);
    expect(search()).toHaveAttribute('aria-controls', screen.getByRole('listbox', { name: 'Countries' }).id);
    expect(search()).toHaveAttribute('aria-autocomplete', 'list');
  });

  it('takes nothing from a FormControl around the phone field', async () => {
    await openMenu(
      <FormControl id="phone" required invalid>
        <FormLabel>Phone</FormLabel>
        <PhoneInput />
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    );
    expect(search().id).not.toBe('phone');
    expect(search()).not.toBeRequired();
    expect(search()).not.toHaveAttribute('aria-invalid', 'true');
    expect(search()).not.toHaveAccessibleDescription('Help');
  });

  /* Checking all 243 rows takes long, so this looks at a few, and at none. */
  it.each(['united', 'zzz'])('passes axe while searching for "%s"', async (text) => {
    const { user, container } = await openMenu();
    await user.keyboard(text);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Country menu — styles', () => {
  const getStyle = createStyleResolver(['top-layer/top-layer.css', 'Button/Button.css', 'PhoneInput/PhoneInput.css']);
  const chevron = () => button().querySelector('.superui-button__enhancer--end') as Element;

  it('shows a thick outline on the button while open, in the color of its state', async () => {
    const { rerender } = await openMenu();
    expect(getStyle(button(), 'outline')).toBe('var(--border-width-strong) solid var(--color-field-border-typing)');
    rerender(<PhoneInput error />);
    expect(getStyle(button(), 'outline-color')).toBe('var(--color-field-border-danger)');
  });

  it('turns the arrow, and at once with reduced motion', async () => {
    render(<PhoneInput />);
    expect(getStyle(chevron(), 'rotate')).toBe('');
    await userEvent.click(button());
    expect(getStyle(chevron(), 'rotate')).toBe('180deg');
    expect(getStyle(chevron(), 'transition')).toContain('--motion-semantic-duration-normal');
    const getCalmStyle = createStyleResolver(['Button/Button.css', 'PhoneInput/PhoneInput.css'], { reducedMotion: true });
    expect(getCalmStyle(chevron(), 'transition')).toBe('none');
  });

  it.each<Theme>(['light', 'dark'])('has readable dial codes on every row in %s', async (theme) => {
    await openMenu();
    const text = getStyle(document.querySelector('.superui-phone-input__country-code') as Element, 'color');
    const surface = 'var(--color-surface-overlay)';
    expect(contrast(text, [surface], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, ['var(--color-background-active)', surface], theme)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(text, ['var(--color-background-active)', 'var(--color-background-selected)', surface], theme)
    ).toBeGreaterThanOrEqual(4.5);
  });

  describe('in the top layer', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    });

    it('shows above everything else before it takes focus', async () => {
      vi.stubGlobal('CSS', { supports: () => true });
      const focused: boolean[] = [];
      Object.assign(HTMLElement.prototype, {
        showPopover(this: HTMLElement) {
          focused.push(this.contains(document.activeElement));
        },
      });
      await openMenu();
      const popup = document.querySelector('.superui-phone-input__menu') as HTMLElement;
      expect(popup).toHaveAttribute('popover', 'manual');
      expect(focused).toEqual([false]);
      expect(getStyle(popup, 'position')).toBe('fixed');
      expect(popup.closest('.superui-popup-scope')).toContainElement(button());
    });
  });
});

describe('PhoneInput — your own countries and language', () => {
  it('lists only those countries, in that language', async () => {
    render(<PhoneInput locale="de" countries={['AT', 'DE', 'CH']} labels={{ countryCode: (code, dialCode) => `Vorwahl ${code} ${dialCode}` }} />);
    const button = screen.getByRole('button', { name: 'Vorwahl AT +43' });
    await userEvent.click(button);
    expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual(['Deutschland +49', 'Österreich +43', 'Schweiz +41']);
    await userEvent.keyboard('germany{Enter}');
    expect(button).toHaveAccessibleName('Vorwahl DE +49');
  });

  it('starts with the United States if it is one of them', () => {
    render(<PhoneInput countries={['CA', 'US']} />);
    expect(screen.getByRole('button')).toHaveAccessibleName('Country code US +1');
  });

  it('has nothing to open with one country', () => {
    const { container } = render(<PhoneInput countries={['IN']} />);
    expect(screen.getByRole('button', { name: 'Country code IN +91' })).toBeDisabled();
    expect(container.firstChild).toHaveClass('superui-phone-input--one-country');
    expect(screen.getByRole('textbox')).toBeEnabled();
  });

  it('takes your words for the number', () => {
    render(<PhoneInput labels={{ phoneNumber: 'Telefonnummer', phoneNumberInput: 'Telefon' }} />);
    expect(screen.getByRole('textbox', { name: 'Telefonnummer' })).toHaveAttribute('placeholder', 'Telefonnummer');
    expect(screen.getByRole('group', { name: 'Telefon' })).toBeInTheDocument();
  });
});
