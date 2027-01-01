export interface PhoneInputLabels {
  /** Accessible name of the country menu. */
  countryMenu: string;
  /** Accessible name and placeholder of the search field in the country menu. */
  searchCountries: string;
  /** Accessible name of the list of countries. */
  countryList: string;
  /** Shown and announced when the search finds nothing. */
  noCountries: string;
  /** Accessible name of the button with the dial code. */
  countryCode: (country: string, dialCode: string) => string;
  /** Accessible name of the number, when it has no label. Also the placeholder. */
  phoneNumber: string;
  /** Accessible name of both parts together, when they have no label. */
  phoneNumberInput: string;
}

export const DEFAULT_LABELS: PhoneInputLabels = {
  countryMenu: 'Choose a country',
  searchCountries: 'Search country or code',
  countryList: 'Countries',
  noCountries: 'No countries found',
  countryCode: (country, dialCode) => `Country code ${country} ${dialCode}`,
  phoneNumber: 'Phone number',
  phoneNumberInput: 'Phone number input',
};
