/** A time zone in a list of your own. */
export interface TimezoneOption {
  /** Such as 'America/New_York'. */
  id: string;
  /** What people see. Without it, the name of the place. */
  label?: string;
}

/** 'common' has the 31 that people use most, and 'all' every zone the browser knows. */
export type TimezoneList = 'common' | 'all' | Array<string | TimezoneOption>;

export interface TimezoneEntry {
  id: string;
  label: string;
  /** Written as UTC-05:00. */
  offset: string;
  /** Such as EST, for places that have one. */
  shortName?: string;
}

/* The offsets are worked out for a date, because most of these places change theirs during the year. */
export const COMMON_ZONES: TimezoneOption[] = [
  { id: 'Pacific/Midway', label: 'Midway Island' },
  { id: 'Pacific/Honolulu', label: 'Hawaii' },
  { id: 'America/Anchorage', label: 'Alaska' },
  { id: 'America/Los_Angeles', label: 'Pacific Time (US)' },
  { id: 'America/Denver', label: 'Mountain Time (US)' },
  { id: 'America/Chicago', label: 'Central Time (US)' },
  { id: 'America/New_York', label: 'Eastern Time (US)' },
  { id: 'America/Caracas', label: 'Caracas' },
  { id: 'America/Halifax', label: 'Atlantic Time (Canada)' },
  { id: 'America/St_Johns', label: 'Newfoundland' },
  { id: 'America/Sao_Paulo', label: 'Sao Paulo' },
  { id: 'Atlantic/South_Georgia', label: 'Mid-Atlantic' },
  { id: 'Atlantic/Azores', label: 'Azores' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Berlin', label: 'Berlin, Frankfurt' },
  { id: 'Europe/Paris', label: 'Paris, Madrid' },
  { id: 'Africa/Cairo', label: 'Cairo' },
  { id: 'Europe/Istanbul', label: 'Istanbul' },
  { id: 'Europe/Moscow', label: 'Moscow' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Asia/Kolkata', label: 'Mumbai, Kolkata' },
  { id: 'Asia/Kathmandu', label: 'Kathmandu' },
  { id: 'Asia/Dhaka', label: 'Dhaka' },
  { id: 'Asia/Bangkok', label: 'Bangkok, Jakarta' },
  { id: 'Asia/Shanghai', label: 'Beijing, Shanghai' },
  { id: 'Asia/Singapore', label: 'Singapore' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'Pacific/Noumea', label: 'Noumea' },
  { id: 'Pacific/Auckland', label: 'Auckland' },
];

/**
 * Places that got another spelling. Some browsers still list the old one, but every browser knows
 * both. The new one is saved, so that a zone has the same id everywhere.
 */
const NEW_IDS: Record<string, string> = {
  'Africa/Asmera': 'Africa/Asmara',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'America/Catamarca': 'America/Argentina/Catamarca',
  'America/Coral_Harbour': 'America/Atikokan',
  'America/Cordoba': 'America/Argentina/Cordoba',
  'America/Godthab': 'America/Nuuk',
  'America/Indianapolis': 'America/Indiana/Indianapolis',
  'America/Jujuy': 'America/Argentina/Jujuy',
  'America/Louisville': 'America/Kentucky/Louisville',
  'America/Mendoza': 'America/Argentina/Mendoza',
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Europe/Kiev': 'Europe/Kyiv',
  'Pacific/Enderbury': 'Pacific/Kanton',
  'Pacific/Ponape': 'Pacific/Pohnpei',
  'Pacific/Truk': 'Pacific/Chuuk',
};

/** False for something that isn't a timezone, which the browser refuses. */
export function isTimezone(id: string) {
  try {
    return Boolean(new Intl.DateTimeFormat('en-US', { timeZone: id }));
  } catch {
    return false;
  }
}

/** The newer spelling, unless this browser is too old for it. */
export const getNewId = (id: string) => (NEW_IDS[id] && isTimezone(NEW_IDS[id]) ? NEW_IDS[id] : id);

/** The place in the id of a timezone, such as "New York". */
const getPlace = (id: string) => id.split('/').at(-1)?.replace(/_/g, ' ') ?? id;

let allZones: TimezoneOption[] | undefined;

/** Every zone the browser knows, with our names for the common ones. */
function getAllZones(): TimezoneOption[] {
  if (allZones) return allZones;
  /* A browser from before 2022 has no list. */
  const known = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];
  const common = new Set(COMMON_ZONES.map(({ id }) => id));
  const rest = known.map(getNewId).filter((id) => !common.has(id) && !id.startsWith('Etc/'));
  allZones = [...COMMON_ZONES, ...Array.from(new Set(rest), (id) => ({ id }))];
  return allZones;
}

export function getZones(list: TimezoneList): TimezoneOption[] {
  if (list === 'common') return COMMON_ZONES;
  if (list === 'all') return getAllZones();
  const zones = new Map<string, TimezoneOption>();
  for (const zone of list) {
    const { id: givenId, label }: TimezoneOption = typeof zone === 'string' ? { id: zone } : zone;
    const id = getNewId(givenId);
    /* The older and the newer spelling are one place, so the first counts. */
    if (!isTimezone(id) || zones.has(id)) continue;
    zones.set(id, { id, label: label ?? COMMON_ZONES.find((common) => common.id === id)?.label });
  }
  return [...zones.values()];
}

/* ─── Names and offsets ──────────────────────────────────────────────────────── */

const formatters = new Map<string, Intl.DateTimeFormat>();

function getZoneName(id: string, locale: string, style: Intl.DateTimeFormatOptions['timeZoneName'], time: number) {
  const key = `${id} ${locale} ${style}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { timeZone: id, timeZoneName: style });
    formatters.set(key, formatter);
  }
  return formatter.formatToParts(time).find((part) => part.type === 'timeZoneName')?.value;
}

/** The offset of a place at one moment, from the browser's own time zone data. */
function getOffset(id: string, time: number) {
  /* GMT-05:00, or only GMT when there is no difference. */
  const name = getZoneName(id, 'en-US', 'longOffset', time) ?? '';
  const [sign, hours, minutes] = name.match(/[+-]|\d+/g) ?? ['+', '00', '00'];
  return {
    offset: `UTC${sign}${hours}:${minutes}`,
    minutes: (Number(hours) * 60 + Number(minutes)) * (sign === '-' ? -1 : 1),
  };
}

/** The name of a timezone in a language, with its place: "heure de l’Est nord-américain, New York". */
const getName = (id: string, locale: string, time: number) =>
  [getZoneName(id, locale, 'longGeneric', time), getPlace(id)].filter(Boolean).join(', ');

/** A browser only knows the short names that people use in the country of its language. */
const NAME_LOCALES: Record<string, string[]> = {
  Africa: ['en-US', 'en-GB', 'en-ZA'],
  America: ['en-US', 'en-CA'],
  Antarctica: ['en-US', 'en-AU'],
  Asia: ['en-US', 'en-IN', 'en-GB', 'ja', 'id'],
  Atlantic: ['en-US', 'en-GB'],
  Australia: ['en-AU'],
  Europe: ['en-US', 'en-GB'],
  Pacific: ['en-US', 'en-AU', 'en-NZ'],
};

/** EST or CET. Places without letters of their own, such as GMT+3, have none. */
function getShortName(id: string, time: number) {
  if (id === 'UTC') return undefined;
  for (const locale of NAME_LOCALES[id.split('/')[0]] ?? ['en-US']) {
    const name = getZoneName(id, locale, 'short', time);
    if (name && /^[A-Z]{2,5}$/.test(name)) return name;
  }
  return undefined;
}

interface EntryOptions {
  time: number;
  locale?: string;
  hasShortNames?: boolean;
}

const getEntry = ({ id, label }: TimezoneOption, { time, locale, hasShortNames }: EntryOptions, isOwnLabel: boolean) => ({
  id,
  label: locale && !(isOwnLabel && label) ? getName(id, locale, time) : (label ?? getPlace(id)),
  shortName: hasShortNames ? getShortName(id, time) : undefined,
  ...getOffset(id, time),
});

/** Every timezone with its offset at that moment, from west to east. Also the chosen one, if the list lacks it. */
export function getEntries(list: TimezoneList, value: string | null, options: EntryOptions): TimezoneEntry[] {
  const zones = getZones(list);
  const isExtra = value !== null && !zones.some(({ id }) => id === value) && isTimezone(value);
  return (isExtra ? [...zones, { id: value }] : zones)
    .map((zone) => getEntry(zone, options, Array.isArray(list)))
    .sort((a, b) => a.minutes - b.minutes || (list === 'all' ? a.label.localeCompare(b.label, options.locale ?? 'en') : 0));
}

/** The chosen timezone alone, which is quicker than the whole list. */
export function getChosen(list: TimezoneList, value: string | null, options: EntryOptions): TimezoneEntry | null {
  if (value === null || !isTimezone(value)) return null;
  const zone = getZones(list === 'all' ? 'common' : list).find(({ id }) => id === value) ?? { id: value };
  return getEntry(zone, options, Array.isArray(list));
}
