export interface PhoneInputLabels {
  /** Accessible name of the country menu. */
  countryMenu: string;
  /** Accessible name and placeholder of the search field in the country menu. */
  searchCountries: string;
  /** Accessible name of the list of countries. */
  countryList: string;
  /** Shown and announced when the search finds nothing. */
  noCountries: string;
}

export const DEFAULT_LABELS: PhoneInputLabels = {
  countryMenu: 'Choose a country',
  searchCountries: 'Search country or code',
  countryList: 'Countries',
  noCountries: 'No countries found',
};
