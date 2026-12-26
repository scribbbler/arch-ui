import { addDays, isSameDay } from '../travel/format';
import { stays, stops, type Facility, type Stay, type StayKind } from '../travel/stays';
import type { DateRange, TripSearch } from './SearchBar';

export const PRICES: [number, number] = [80, 200];
export const LONGEST_WALK = 25;
export const KINDS: StayKind[] = ['House', 'Flat', 'Cabin', 'Boat', 'Carriage'];

export interface Filters {
  walk: number;
  price: [number, number];
  kinds: StayKind[];
  facilities: Facility[];
}

export const NO_FILTERS: Filters = { walk: LONGEST_WALK, price: PRICES, kinds: [], facilities: [] };

export type Order = 'line' | 'walk' | 'price' | 'rating';

/** The nights that someone else has. The night belongs to the day it starts on. */
export const isTaken = (stay: Stay, date: Date) => stay.taken.some((day) => isSameDay(date, new Date(2027, 4, day)));

export function isFree(stay: Stay, { start, end }: DateRange) {
  if (!start || !end) return true;
  for (let night = start; night < end; night = addDays(night, 1)) if (isTaken(stay, night)) return false;
  return true;
}

const byLine = (a: Stay, b: Stay) => stops.findIndex(({ id }) => id === a.stop) - stops.findIndex(({ id }) => id === b.stop) || a.walk - b.walk;

const ORDERS: Record<Order, (a: Stay, b: Stay) => number> = {
  line: byLine,
  walk: (a, b) => a.walk - b.walk,
  price: (a, b) => a.price - b.price,
  rating: (a, b) => b.rating - a.rating,
};

export function findStays({ stop, dates, guests }: TripSearch, { walk, price, kinds, facilities }: Filters, order: Order): Stay[] {
  return stays
    .filter(
      (stay) =>
        (!stop || stay.stop === stop) &&
        stay.sleeps >= guests &&
        stay.walk <= walk &&
        stay.price >= price[0] &&
        stay.price <= price[1] &&
        (!kinds.length || kinds.includes(stay.kind)) &&
        facilities.every((facility) => stay.facilities.includes(facility)) &&
        isFree(stay, dates),
    )
    .sort(ORDERS[order]);
}
