import { describe, expect, it, vi } from 'vitest';
import { COUNTRIES, COUNTRY_DIAL_CODES, MAIN_COUNTRIES, getCountries, searchCountries } from './countries';

const codes = (search: string, chosen?: string) => searchCountries(search, chosen).map(({ code }) => code);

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
    expect(codes(search)).toEqual(['GB', 'GG', 'IM', 'JE']);
  });

  it('has a main country for every dial code that places share, and no other', () => {
    const shared = COUNTRIES.map(({ dialCode }) => dialCode).filter((code, i, all) => all.indexOf(code) !== i);
    expect(Object.keys(MAIN_COUNTRIES).sort()).toEqual([...new Set(shared)].sort());
  });

  it.each(Object.entries(MAIN_COUNTRIES))('puts the main country first for %s', (dialCode, main) => {
    expect(COUNTRY_DIAL_CODES[main]).toBe(dialCode);
    expect(codes(dialCode)[0]).toBe(main);
  });

  it('puts the chosen country before the main one, but only if it matches', () => {
    expect(codes('+1', 'CA').slice(0, 2)).toEqual(['CA', 'US']);
    expect(codes('+44', 'JE')).toEqual(['JE', 'GB', 'GG', 'IM']);
    expect(codes('+44', 'CA')).toEqual(['GB', 'GG', 'IM', 'JE']);
  });

  it.each([
    ['uk', 'GB'],
    ['U.K.', 'GB'],
    ['gb', 'GB'],
    ['us', 'US'],
    ['USA', 'US'],
    ['uae', 'AE'],
    ['de', 'DE'],
  ])('puts the country with the short name "%s" first', (search, code) => {
    expect(codes(search)[0]).toBe(code);
    expect(codes(search).filter((found) => found === code)).toHaveLength(1);
  });

  it('still finds names after a short name', () => {
    expect(codes('uk')).toEqual(['GB', 'UA']);
  });

  it('finds dial codes by how they start', () => {
    expect(codes('7')).toEqual(['RU', 'KZ']);
    expect(codes('35')).toContain('PT');
    expect(codes('35')).not.toContain('MA');
  });

  it('finds nothing for a text that no country has', () => {
    expect(codes('zzz')).toEqual([]);
    expect(codes('+999')).toEqual([]);
  });
});

describe('Countries in another language', () => {
  const names = (locale: string, codes?: string[]) => getCountries(locale, codes).map(({ name }) => name);

  it('takes the names and their order from the browser', () => {
    expect(names('de', ['US', 'AT', 'DE', 'EG'])).toEqual(['Ägypten', 'Deutschland', 'Österreich', 'Vereinigte Staaten']);
    expect(getCountries('ja')).toHaveLength(243);
    expect(getCountries('de')).toBe(getCountries('de'));
  });

  it('finds the name in that language, and the English one', () => {
    const german = getCountries('de');
    expect(searchCountries('osterr', undefined, german)[0].code).toBe('AT');
    expect(searchCountries('austria', undefined, german)[0].code).toBe('AT');
    expect(searchCountries('43', undefined, german)[0].code).toBe('AT');
  });

  it('stays in English for English, and for a language that does not exist', () => {
    expect(getCountries('en-GB')).toBe(COUNTRIES);
    expect(getCountries('not a language')).toBe(COUNTRIES);
    expect(getCountries('xx')).toBe(COUNTRIES);
  });

  it('stays in English in a browser without the names', () => {
    vi.stubGlobal('Intl', { ...Intl, DisplayNames: undefined });
    expect(getCountries('sv')).toBe(COUNTRIES);
    vi.unstubAllGlobals();
  });

  it('leaves only the countries you choose, and ignores codes it does not know', () => {
    expect(names('en', ['SE', 'DK', 'ZZ'])).toEqual(['Denmark', 'Sweden']);
  });
});
