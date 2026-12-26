import { addDays, TODAY } from '../travel/format';
import { getStay, type Stay } from '../travel/stays';

/** The trip of this example. It is 14:40, and Noor is on the train. */
export const trip = {
  guest: 'Noor Vey',
  code: 'BK-4K7Q',
  stay: getStay('boathouse') as Stay,
  start: TODAY,
  end: addDays(TODAY, 3),
  guests: 2,
  train: { leaves: '14:12', arrives: '15:22', minutesLeft: 42, minutes: 70, coach: '2' },
  arrivesOnFoot: '15:34',
  door: '4816',
  wifi: { name: 'Boathouse 4', password: 'heron-lamp-oar' },
};

export const pastTrips = [
  { stay: getStay('signal-box') as Stay, dates: '9 to 11 April 2027' },
  { stay: getStay('lamp-cottage') as Stay, dates: '20 to 24 September 2026' },
];

export const CHECK_IN_TIME = '15:00';
export const CHECK_OUT_TIME = '11:00';

export const paid = [
  { name: 'Boathouse for 3 nights', amount: 426 },
  { name: 'Cleaning', amount: 35 },
];
/** When people cancel on the day itself, they pay the first night. */
export const refund = 426 + 35 - 142;

export const firstMessages = [
  { id: 1, from: trip.stay.host, text: 'Hi Noor, I’m glad you’re coming. Which train do you take?', time: 'Yesterday, 18:20' },
  { id: 2, text: 'The one that gets in at 15:22. Is there a shop on the way?', time: 'Yesterday, 18:42' },
  { id: 3, from: trip.stay.host, text: 'Yes, the village shop is open until 18:00. The bakery sells out by noon, though.', time: 'Yesterday, 18:45' },
  { id: 4, from: trip.stay.host, text: 'The stove is laid. You only need a match.', time: '13:05' },
];
export const answers = [
  'Of course. I’m around until six, so just write.',
  'Have a good trip! The kettle is on the shelf above the sink.',
  'I’ll look into it and write back tonight.',
];

/** Places near the stay. `at` is a point on the map of the village. */
export const places = [
  {
    id: 'stay',
    name: trip.stay.name,
    kind: 'Your stay',
    at: { x: 452, y: 240 },
    text: '12 min walk from the station, flat and paved.',
    hours: 'Check-in from 15:00',
  },
  {
    id: 'bakery',
    name: 'Lakeside Bakery',
    kind: 'Bakery',
    at: { x: 226, y: 262 },
    text: 'On your way. Rye bread, and buns with cardamom.',
    hours: 'Closed now, opens at 7:00',
  },
  {
    id: 'shop',
    name: 'Village shop',
    kind: 'Groceries',
    at: { x: 84, y: 160 },
    text: '3 min from the station. Milk, matches and postcards.',
    hours: 'Open until 18:00',
  },
  { id: 'jetty', name: 'Swimming jetty', kind: 'Lake', at: { x: 548, y: 262 }, text: '5 min from your stay. The water is 14 degrees.', hours: 'Always open' },
];
