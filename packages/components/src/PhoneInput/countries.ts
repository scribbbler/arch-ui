/* Country names, ISO 3166-1 two-letter codes, and ITU-T E.164 country calling codes, in the order
   of the English names. Places that share a code, such as the United States and Canada, each have
   their own row. An area code is part of the number, so the Bahamas have +1 and not +1 242.

   Left out: the five ISO entries without people who live there or a dial code of their own (AQ, BV,
   HM, TF and UM), and two whose code the ITU doesn't confirm (GS and PN). Kosovo is in, as XK: it
   has a dial code, but no official ISO code. */

export interface Country {
  /** ISO 3166-1 two-letter code. */
  code: string;
  name: string;
  /** The English name, when `name` is in another language. */
  englishName?: string;
  /** With the plus sign, such as +44. */
  dialCode: string;
}

const ROWS: [code: string, name: string, digits: string][] = [
  ['AF', 'Afghanistan', '93'],
  ['AX', 'Åland Islands', '358'],
  ['AL', 'Albania', '355'],
  ['DZ', 'Algeria', '213'],
  ['AS', 'American Samoa', '1'],
  ['AD', 'Andorra', '376'],
  ['AO', 'Angola', '244'],
  ['AI', 'Anguilla', '1'],
  ['AG', 'Antigua and Barbuda', '1'],
  ['AR', 'Argentina', '54'],
  ['AM', 'Armenia', '374'],
  ['AW', 'Aruba', '297'],
  ['AU', 'Australia', '61'],
  ['AT', 'Austria', '43'],
  ['AZ', 'Azerbaijan', '994'],
  ['BS', 'Bahamas', '1'],
  ['BH', 'Bahrain', '973'],
  ['BD', 'Bangladesh', '880'],
  ['BB', 'Barbados', '1'],
  ['BY', 'Belarus', '375'],
  ['BE', 'Belgium', '32'],
  ['BZ', 'Belize', '501'],
  ['BJ', 'Benin', '229'],
  ['BM', 'Bermuda', '1'],
  ['BT', 'Bhutan', '975'],
  ['BO', 'Bolivia', '591'],
  ['BA', 'Bosnia and Herzegovina', '387'],
  ['BW', 'Botswana', '267'],
  ['BR', 'Brazil', '55'],
  ['IO', 'British Indian Ocean Territory', '246'],
  ['VG', 'British Virgin Islands', '1'],
  ['BN', 'Brunei', '673'],
  ['BG', 'Bulgaria', '359'],
  ['BF', 'Burkina Faso', '226'],
  ['BI', 'Burundi', '257'],
  ['KH', 'Cambodia', '855'],
  ['CM', 'Cameroon', '237'],
  ['CA', 'Canada', '1'],
  ['CV', 'Cape Verde', '238'],
  ['BQ', 'Caribbean Netherlands', '599'],
  ['KY', 'Cayman Islands', '1'],
  ['CF', 'Central African Republic', '236'],
  ['TD', 'Chad', '235'],
  ['CL', 'Chile', '56'],
  ['CN', 'China', '86'],
  ['CX', 'Christmas Island', '61'],
  ['CC', 'Cocos (Keeling) Islands', '61'],
  ['CO', 'Colombia', '57'],
  ['KM', 'Comoros', '269'],
  ['CG', 'Congo (Brazzaville)', '242'],
  ['CD', 'Congo (Kinshasa)', '243'],
  ['CK', 'Cook Islands', '682'],
  ['CR', 'Costa Rica', '506'],
  ['CI', 'Côte d’Ivoire (Ivory Coast)', '225'],
  ['HR', 'Croatia', '385'],
  ['CU', 'Cuba', '53'],
  ['CW', 'Curaçao', '599'],
  ['CY', 'Cyprus', '357'],
  ['CZ', 'Czechia', '420'],
  ['DK', 'Denmark', '45'],
  ['DJ', 'Djibouti', '253'],
  ['DM', 'Dominica', '1'],
  ['DO', 'Dominican Republic', '1'],
  ['EC', 'Ecuador', '593'],
  ['EG', 'Egypt', '20'],
  ['SV', 'El Salvador', '503'],
  ['GQ', 'Equatorial Guinea', '240'],
  ['ER', 'Eritrea', '291'],
  ['EE', 'Estonia', '372'],
  ['SZ', 'Eswatini', '268'],
  ['ET', 'Ethiopia', '251'],
  ['FK', 'Falkland Islands', '500'],
  ['FO', 'Faroe Islands', '298'],
  ['FJ', 'Fiji', '679'],
  ['FI', 'Finland', '358'],
  ['FR', 'France', '33'],
  ['GF', 'French Guiana', '594'],
  ['PF', 'French Polynesia', '689'],
  ['GA', 'Gabon', '241'],
  ['GM', 'Gambia', '220'],
  ['GE', 'Georgia', '995'],
  ['DE', 'Germany', '49'],
  ['GH', 'Ghana', '233'],
  ['GI', 'Gibraltar', '350'],
  ['GR', 'Greece', '30'],
  ['GL', 'Greenland', '299'],
  ['GD', 'Grenada', '1'],
  ['GP', 'Guadeloupe', '590'],
  ['GU', 'Guam', '1'],
  ['GT', 'Guatemala', '502'],
  ['GG', 'Guernsey', '44'],
  ['GN', 'Guinea', '224'],
  ['GW', 'Guinea-Bissau', '245'],
  ['GY', 'Guyana', '592'],
  ['HT', 'Haiti', '509'],
  ['HN', 'Honduras', '504'],
  ['HK', 'Hong Kong', '852'],
  ['HU', 'Hungary', '36'],
  ['IS', 'Iceland', '354'],
  ['IN', 'India', '91'],
  ['ID', 'Indonesia', '62'],
  ['IR', 'Iran', '98'],
  ['IQ', 'Iraq', '964'],
  ['IE', 'Ireland', '353'],
  ['IM', 'Isle of Man', '44'],
  ['IL', 'Israel', '972'],
  ['IT', 'Italy', '39'],
  ['JM', 'Jamaica', '1'],
  ['JP', 'Japan', '81'],
  ['JE', 'Jersey', '44'],
  ['JO', 'Jordan', '962'],
  ['KZ', 'Kazakhstan', '7'],
  ['KE', 'Kenya', '254'],
  ['KI', 'Kiribati', '686'],
  ['XK', 'Kosovo', '383'],
  ['KW', 'Kuwait', '965'],
  ['KG', 'Kyrgyzstan', '996'],
  ['LA', 'Laos', '856'],
  ['LV', 'Latvia', '371'],
  ['LB', 'Lebanon', '961'],
  ['LS', 'Lesotho', '266'],
  ['LR', 'Liberia', '231'],
  ['LY', 'Libya', '218'],
  ['LI', 'Liechtenstein', '423'],
  ['LT', 'Lithuania', '370'],
  ['LU', 'Luxembourg', '352'],
  ['MO', 'Macao', '853'],
  ['MG', 'Madagascar', '261'],
  ['MW', 'Malawi', '265'],
  ['MY', 'Malaysia', '60'],
  ['MV', 'Maldives', '960'],
  ['ML', 'Mali', '223'],
  ['MT', 'Malta', '356'],
  ['MH', 'Marshall Islands', '692'],
  ['MQ', 'Martinique', '596'],
  ['MR', 'Mauritania', '222'],
  ['MU', 'Mauritius', '230'],
  ['YT', 'Mayotte', '262'],
  ['MX', 'Mexico', '52'],
  ['FM', 'Micronesia', '691'],
  ['MD', 'Moldova', '373'],
  ['MC', 'Monaco', '377'],
  ['MN', 'Mongolia', '976'],
  ['ME', 'Montenegro', '382'],
  ['MS', 'Montserrat', '1'],
  ['MA', 'Morocco', '212'],
  ['MZ', 'Mozambique', '258'],
  ['MM', 'Myanmar (Burma)', '95'],
  ['NA', 'Namibia', '264'],
  ['NR', 'Nauru', '674'],
  ['NP', 'Nepal', '977'],
  ['NL', 'Netherlands', '31'],
  ['NC', 'New Caledonia', '687'],
  ['NZ', 'New Zealand', '64'],
  ['NI', 'Nicaragua', '505'],
  ['NE', 'Niger', '227'],
  ['NG', 'Nigeria', '234'],
  ['NU', 'Niue', '683'],
  ['NF', 'Norfolk Island', '672'],
  ['KP', 'North Korea', '850'],
  ['MK', 'North Macedonia', '389'],
  ['MP', 'Northern Mariana Islands', '1'],
  ['NO', 'Norway', '47'],
  ['OM', 'Oman', '968'],
  ['PK', 'Pakistan', '92'],
  ['PW', 'Palau', '680'],
  ['PS', 'Palestine', '970'],
  ['PA', 'Panama', '507'],
  ['PG', 'Papua New Guinea', '675'],
  ['PY', 'Paraguay', '595'],
  ['PE', 'Peru', '51'],
  ['PH', 'Philippines', '63'],
  ['PL', 'Poland', '48'],
  ['PT', 'Portugal', '351'],
  ['PR', 'Puerto Rico', '1'],
  ['QA', 'Qatar', '974'],
  ['RE', 'Réunion', '262'],
  ['RO', 'Romania', '40'],
  ['RU', 'Russia', '7'],
  ['RW', 'Rwanda', '250'],
  ['BL', 'Saint Barthélemy', '590'],
  ['SH', 'Saint Helena', '290'],
  ['KN', 'Saint Kitts and Nevis', '1'],
  ['LC', 'Saint Lucia', '1'],
  ['MF', 'Saint Martin', '590'],
  ['PM', 'Saint Pierre and Miquelon', '508'],
  ['VC', 'Saint Vincent and the Grenadines', '1'],
  ['WS', 'Samoa', '685'],
  ['SM', 'San Marino', '378'],
  ['ST', 'São Tomé and Príncipe', '239'],
  ['SA', 'Saudi Arabia', '966'],
  ['SN', 'Senegal', '221'],
  ['RS', 'Serbia', '381'],
  ['SC', 'Seychelles', '248'],
  ['SL', 'Sierra Leone', '232'],
  ['SG', 'Singapore', '65'],
  ['SX', 'Sint Maarten', '1'],
  ['SK', 'Slovakia', '421'],
  ['SI', 'Slovenia', '386'],
  ['SB', 'Solomon Islands', '677'],
  ['SO', 'Somalia', '252'],
  ['ZA', 'South Africa', '27'],
  ['KR', 'South Korea', '82'],
  ['SS', 'South Sudan', '211'],
  ['ES', 'Spain', '34'],
  ['LK', 'Sri Lanka', '94'],
  ['SD', 'Sudan', '249'],
  ['SR', 'Suriname', '597'],
  ['SJ', 'Svalbard and Jan Mayen', '47'],
  ['SE', 'Sweden', '46'],
  ['CH', 'Switzerland', '41'],
  ['SY', 'Syria', '963'],
  ['TW', 'Taiwan', '886'],
  ['TJ', 'Tajikistan', '992'],
  ['TZ', 'Tanzania', '255'],
  ['TH', 'Thailand', '66'],
  ['TL', 'Timor-Leste', '670'],
  ['TG', 'Togo', '228'],
  ['TK', 'Tokelau', '690'],
  ['TO', 'Tonga', '676'],
  ['TT', 'Trinidad and Tobago', '1'],
  ['TN', 'Tunisia', '216'],
  ['TR', 'Türkiye (Turkey)', '90'],
  ['TM', 'Turkmenistan', '993'],
  ['TC', 'Turks and Caicos Islands', '1'],
  ['TV', 'Tuvalu', '688'],
  ['UG', 'Uganda', '256'],
  ['UA', 'Ukraine', '380'],
  ['AE', 'United Arab Emirates', '971'],
  ['GB', 'United Kingdom', '44'],
  ['US', 'United States', '1'],
  ['VI', 'United States Virgin Islands', '1'],
  ['UY', 'Uruguay', '598'],
  ['UZ', 'Uzbekistan', '998'],
  ['VU', 'Vanuatu', '678'],
  ['VA', 'Vatican City', '39'],
  ['VE', 'Venezuela', '58'],
  ['VN', 'Vietnam', '84'],
  ['WF', 'Wallis and Futuna', '681'],
  ['EH', 'Western Sahara', '212'],
  ['YE', 'Yemen', '967'],
  ['ZM', 'Zambia', '260'],
  ['ZW', 'Zimbabwe', '263'],
];

export const COUNTRIES: Country[] = ROWS.map(([code, name, digits]) => ({
  code,
  name,
  dialCode: `+${digits}`,
}));

const byLocale = new Map<string, Country[]>();

/** In the browser's own words. Names it doesn't know stay in English. */
function translate(locale: string): Country[] {
  try {
    const names = new Intl.DisplayNames(locale, { type: 'region', fallback: 'none' });
    /* A language that the browser doesn't have gives names in the language of the device. */
    if (!Intl.DisplayNames.supportedLocalesOf(locale).length) return COUNTRIES;
    const { compare } = new Intl.Collator(locale);
    return COUNTRIES.map((country) => ({
      ...country,
      name: names.of(country.code) ?? country.name,
      englishName: country.name,
    })).sort((a, b) => compare(a.name, b.name));
  } catch {
    return COUNTRIES;
  }
}

/** The countries in the order of their names in this language. `codes` leaves only those. */
export function getCountries(locale = 'en', codes?: readonly string[]): Country[] {
  let all = COUNTRIES;
  if (!/^en\b/i.test(locale)) {
    all = byLocale.get(locale) ?? translate(locale);
    byLocale.set(locale, all);
  }
  return codes ? all.filter(({ code }) => codes.includes(code)) : all;
}

/** The dial code of each country, by its two-letter code. */
export const COUNTRY_DIAL_CODES: Record<string, string> = Object.fromEntries(
  COUNTRIES.map(({ code, dialCode }) => [code, dialCode])
);

/** Lowercase, without accents, so "reunion" finds Réunion. */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").toLowerCase().trim();

/** The country that people mean by a dial code that more than one place uses. */
export const MAIN_COUNTRIES: Record<string, string> = {
  '+1': 'US',
  '+7': 'RU',
  '+39': 'IT',
  '+44': 'GB',
  '+47': 'NO',
  '+61': 'AU',
  '+212': 'MA',
  '+262': 'RE',
  '+358': 'FI',
  '+590': 'GP',
  '+599': 'CW',
};

/** Short names that people type and that are not two-letter codes. */
const SHORT_NAMES: Record<string, string> = { uk: 'GB', usa: 'US', uae: 'AE' };

/** Puts the lowest rank first. Countries of the same rank keep the order of their names. */
const sortByRank = (countries: Country[], getRank: (country: Country) => number) =>
  countries
    .map((country) => ({ country, rank: getRank(country) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ country }) => country);

/**
 * Finds countries by a part of the name, by the two-letter code or a short name such as UK, or by
 * the start of the dial code, with or without the plus sign.
 *
 * By dial code, the chosen country comes first, then the main country of each code. By name, an
 * exact code or short name comes first, then names that start with the text. The English name works
 * in every language.
 */
export function searchCountries(search: string, chosen?: string, countries = COUNTRIES): Country[] {
  const query = simplify(search);
  if (!query) return countries;

  if (/^\+?[\d\s]*$/.test(query)) {
    const dialCode = `+${query.replace(/\D/g, '')}`;
    return sortByRank(
      countries.filter((country) => country.dialCode.startsWith(dialCode)),
      (country) => {
        if (country.code === chosen) return 0;
        return (MAIN_COUNTRIES[country.dialCode] ?? country.code) === country.code ? 1 : 2;
      }
    );
  }

  /* So U.K. works too. */
  const short = query.replace(/\./g, '');
  const exact = SHORT_NAMES[short] ?? short.toUpperCase();
  return sortByRank(
    countries.filter(
      ({ code, name, englishName = '' }) =>
        code === exact || simplify(name).includes(query) || simplify(englishName).includes(query)
    ),
    ({ code, name }) => {
      if (code === exact) return 0;
      return simplify(name).startsWith(query) ? 1 : 2;
    }
  );
}
