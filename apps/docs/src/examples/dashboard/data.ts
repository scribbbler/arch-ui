import { addDays, countNights, TODAY } from '../travel/format';
import { stays, type Stay } from '../travel/stays';

/** The person who uses this dashboard, and the four stays she rents out. */
export const HOST = 'Ines Marrow';
export const hostStays: Stay[] = stays.filter(({ host }) => host === HOST);

export type BookingStatus = 'New' | 'Confirmed' | 'Staying' | 'Past' | 'Canceled';

export interface Booking {
  id: string;
  guest: string;
  stay: string;
  stayName: string;
  start: Date;
  end: Date;
  nights: number;
  guests: number;
  total: number;
  status: BookingStatus;
  /** When the train of the guests gets in. */
  train: string;
  note?: string;
}

const NAMES = [
  'Noor Vey',
  'Casper Lund',
  'Amara Osei',
  'Jonah Pell',
  'Lin Tao',
  'Greta Holm',
  'Rafi Aziz',
  'Elsie Crane',
  'Mateo Ruiz',
  'Hana Sato',
  'Owen Brandt',
  'Yara Haddad',
  'Felix Moor',
  'Priya Nair',
  'Signe Dahl',
  'Theo Marsh',
  'Ada Kowal',
  'Bram Visser',
  'Lucia Ferri',
  'Kofi Mensah',
];
const TRAINS = ['11:22', '13:22', '15:22', '16:22', '17:22', '19:22'];

/* A small, fixed series of numbers, so that everybody sees the same bookings. */
function createSeries(seed: number) {
  let value = seed;
  return (below: number) => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return Math.floor((value / 2147483648) * below);
  };
}

const getStatus = (start: Date, end: Date, pick: number): BookingStatus => {
  if (pick === 0) return 'Canceled';
  if (end <= TODAY) return 'Past';
  if (start < TODAY) return 'Staying';
  return pick <= 2 && start > addDays(TODAY, 3) ? 'New' : 'Confirmed';
};

/** Fills each stay with bookings from the middle of April to the end of June. */
export function createBookings(seed: number): Booking[] {
  const next = createSeries(seed);
  const list: Booking[] = [];
  for (const stay of hostStays) {
    let day = addDays(TODAY, -28 + next(3));
    while (day < addDays(TODAY, 48)) {
      /* Noor has the boathouse in the mobile app too. */
      const isNoor = stay.id === 'boathouse' && day <= TODAY && addDays(day, 5) > TODAY;
      const start = isNoor ? TODAY : day;
      const end = addDays(start, isNoor ? 3 : 2 + next(4));
      const status = isNoor ? 'Confirmed' : getStatus(start, end, next(12));
      list.push({
        id: `BK-${1200 + list.length * 7}`,
        guest: isNoor ? NAMES[0] : NAMES[1 + next(NAMES.length - 1)],
        stay: stay.id,
        stayName: stay.name,
        start,
        end,
        nights: countNights(start, end),
        guests: isNoor ? 2 : 1 + next(stay.sleeps),
        total: countNights(start, end) * stay.price,
        status,
        train: isNoor ? '15:22' : TRAINS[next(TRAINS.length)],
      });
      day = addDays(end, next(3));
    }
  }
  return list;
}

export const allBookings = createBookings(7313);

const isBooked = ({ status }: Booking) => status !== 'New' && status !== 'Canceled';

/** Whole months, in euros. */
const months = [
  { month: 'Jan', income: 4210 },
  { month: 'Feb', income: 4880 },
  { month: 'Mar', income: 6350 },
  { month: 'Apr', income: 8120 },
];

/** Income counts on the day guests arrive, so May stops at today. What comes later is `ahead`. */
export function getIncome(bookings: Booking[]) {
  const inMay = bookings.filter((booking) => isBooked(booking) && booking.start.getMonth() === 4);
  const add = (list: Booking[]) => list.reduce((sum, { total }) => sum + total, 0);
  const may = add(inMay.filter(({ start }) => start <= TODAY));
  return { may, ahead: add(inMay.filter(({ start }) => start > TODAY)), months: [...months, { month: 'May so far', income: may }] };
}

const MAY_DAYS = 31;

/** How many nights of May are booked, for each stay. */
export function getOccupancy(bookings: Booking[]) {
  const rows = hostStays.map(({ id, name }) => {
    const booked = bookings.filter((booking) => booking.stay === id && isBooked(booking));
    let nights = 0;
    for (let day = 1; day <= MAY_DAYS; day += 1) {
      const night = new Date(2027, 4, day);
      if (booked.some(({ start, end }) => start <= night && night < end)) nights += 1;
    }
    return { stay: name, nights, share: Math.round((nights / MAY_DAYS) * 100) };
  });
  const nights = rows.reduce((sum, row) => sum + row.nights, 0);
  const all = MAY_DAYS * rows.length;
  return { rows: rows.sort((a, b) => b.share - a.share), nights, all, share: Math.round((nights / all) * 100) };
}
