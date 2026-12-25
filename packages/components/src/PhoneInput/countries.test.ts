import { describe, expect, it } from 'vitest';
import { COUNTRIES, COUNTRY_DIAL_CODES, searchCountries } from './countries';

const codes = (search: string) => searchCountries(search).map(({ code }) => code);

describe('Country data', () => {
  it('has each country once, in the order of its name', () => {
    expect(COUNTRIES).toHaveLength(243);
    expect(new Set(COUNTRIES.map(({ code }) => code)).size).toBe(243);
    expect(new Set(COUNTRIES.map(({ name }) => name)).size).toBe(243);
    const names = COUNTRIES.map(({ name }) => name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('uses codes that name a real place, and dial codes of one to three digits', () => {
    const regions = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
    COUNTRIES.forEach(({ code, dialCode }) => {
      expect(regions.of(code), code).toBeTruthy();
      expect(dialCode, code).toMatch(/^\+[1-9]\d{0,2}$/);
    });
  });

  it.each(Object.entries({
    US: '+1', CA: '+1', BS: '+1', GB: '+44', JE: '+44', IN: '+91', DE: '+49', FR: '+33', JP: '+81', AU: '+61',
    BR: '+55', CN: '+86', KZ: '+7', VA: '+39', AX: '+358', EH: '+212', RE: '+262', CW: '+599', XK: '+383', TL: '+670',
  }))('knows the dial code of %s', (code, dialCode) => {
    expect(COUNTRY_DIAL_CODES[code]).toBe(dialCode);
  });
});

describe('Searching countries', () => {
  it('finds every country without a search', () => {
    expect(searchCountries('  ')).toHaveLength(243);
  });

  it('finds a part of a name, and puts names that start with it first', () => {
    const found = codes('IN');
    expect(found.slice(0, 2)).toEqual(['IN', 'ID']);
    expect(found).toContain('CN');
  });

  it.each([
    ['reunion', 'RE'],
    ['Åland isl', 'AX'],
    ["cote d'iv", 'CI'],
    ['ivory', 'CI'],
    ['turkey', 'TR'],
  ])('finds "%s" however it is written', (search, code) => {
    expect(codes(search)).toEqual([code]);
  });

  it.each(['44', '+44', ' + 44 '])('finds the dial code "%s"', (search) => {
    expect(codes(search)).toEqual(['GG', 'IM', 'JE', 'GB']);
  });

  it('finds dial codes by how they start, with an exact one first', () => {
    expect(codes('7')).toEqual(['KZ', 'RU']);
    expect(codes('35')).toContain('PT');
    expect(codes('35')).not.toContain('MA');
  });

  it('finds nothing for a text that no country has', () => {
    expect(codes('zzz')).toEqual([]);
    expect(codes('+999')).toEqual([]);
  });
});
