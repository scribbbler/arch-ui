/* The business is made up. Its name is in business.json. The places, stays, people, prices and reviews are made up too. */

export type StopId = 'tarrow' | 'low-brennick' | 'quillmere' | 'orsel-bay' | 'pellan-quay';

export interface Stop {
  id: StopId;
  name: string;
  /** Minutes on the train from Aldercross Central. */
  minutes: number;
  text: string;
}

/** The stops of the Estuary Line, in the order of the train. */
export const stops: Stop[] = [
  { id: 'tarrow', name: 'Tarrow', minutes: 35, text: 'Orchards and a slow river' },
  { id: 'low-brennick', name: 'Low Brennick', minutes: 52, text: 'Water mills and meadows' },
  { id: 'quillmere', name: 'Quillmere', minutes: 70, text: 'Boats, reeds and a wide lake' },
  { id: 'orsel-bay', name: 'Orsel Bay', minutes: 84, text: 'Cliffs and a long beach' },
  { id: 'pellan-quay', name: 'Pellan Quay', minutes: 100, text: 'A small harbor at the end of the line' },
];

export type Facility = 'wifi' | 'kitchen' | 'stove' | 'washer' | 'pets' | 'desk' | 'bikes' | 'step-free';
export type StayKind = 'House' | 'Flat' | 'Cabin' | 'Boat' | 'Carriage';

export interface Stay {
  id: string;
  name: string;
  kind: StayKind;
  stop: StopId;
  /** Minutes on foot from the platform to the door. */
  walk: number;
  /** What the walk is like, in a few words. */
  path: string;
  sleeps: number;
  beds: string;
  /** Euros for one night. */
  price: number;
  rating: number;
  reviews: number;
  facilities: Facility[];
  text: string;
  host: string;
  steps: string[];
  /** Nights that someone else has booked, as days in May 2027. */
  taken: number[];
}

export const stays: Stay[] = [
  {
    id: 'signal-box',
    name: 'The Signal Box',
    kind: 'House',
    stop: 'tarrow',
    walk: 3,
    path: 'Flat, paved',
    sleeps: 2,
    beds: '1 double bed',
    price: 118,
    rating: 4.9,
    reviews: 86,
    facilities: ['wifi', 'kitchen', 'stove', 'desk'],
    text: 'Windows on three sides, right above the old track. The levers are still there, and you may pull them. The last train passes at 22:40.',
    host: 'Tobias Renn',
    steps: ['Leave the platform by the white gate.', 'Follow the fence for 200 meters.', 'Take the outside stairs. The door is at the top.'],
    taken: [15, 16, 22, 23],
  },
  {
    id: 'orchard-cabin',
    name: 'Orchard Cabin',
    kind: 'Cabin',
    stop: 'tarrow',
    walk: 14,
    path: 'One hill, gravel',
    sleeps: 4,
    beds: '1 double bed, 2 single beds',
    price: 96,
    rating: 4.7,
    reviews: 51,
    facilities: ['kitchen', 'stove', 'pets', 'bikes'],
    text: 'A wooden cabin between old apple trees. There is no wifi and hardly any phone signal. Pick what is ripe.',
    host: 'Maud Ellery',
    steps: ['Turn left out of the station.', 'Walk up Cider Lane to the top of the hill.', 'Go through the green gate, then between the trees.'],
    taken: [21, 22],
  },
  {
    id: 'mill-loft',
    name: 'Mill Loft',
    kind: 'Flat',
    stop: 'low-brennick',
    walk: 9,
    path: 'Flat, paved',
    sleeps: 2,
    beds: '1 double bed',
    price: 104,
    rating: 4.8,
    reviews: 120,
    facilities: ['wifi', 'kitchen', 'washer', 'desk'],
    text: 'The top floor of a water mill. You hear the wheel by day, and it rests at night. Big beams, so mind your head.',
    host: 'Ines Marrow',
    steps: ['Cross the bridge next to the station.', 'Keep the river on your right.', 'The mill is the tall building with the wheel. Ring the lower bell.'],
    taken: [18, 19],
  },
  {
    id: 'old-carriage',
    name: 'The Old Carriage',
    kind: 'Carriage',
    stop: 'low-brennick',
    walk: 6,
    path: 'Flat, grass',
    sleeps: 3,
    beds: '1 double bed, 1 single bed',
    price: 89,
    rating: 4.6,
    reviews: 74,
    facilities: ['stove', 'pets', 'bikes'],
    text: 'A carriage from 1931 on its own piece of track. You sleep where second class used to sit, and wake up in a meadow.',
    host: 'Tobias Renn',
    steps: ['Walk to the far end of the platform.', 'Take the grass path behind the shed.', 'Climb the two steps at the back of the carriage.'],
    taken: [14, 15, 28, 29],
  },
  {
    id: 'boathouse',
    name: 'Boathouse No. 4',
    kind: 'House',
    stop: 'quillmere',
    walk: 12,
    path: 'Flat, paved',
    sleeps: 4,
    beds: '1 double bed, 2 single beds',
    price: 142,
    rating: 4.9,
    reviews: 133,
    facilities: ['wifi', 'kitchen', 'stove', 'washer', 'pets', 'step-free'],
    text: 'The big doors open straight onto the lake. Downstairs is one long room with a stove. The rowing boat is yours to use.',
    host: 'Ines Marrow',
    steps: ['Leave the station on the lake side.', 'Follow the water past the bakery.', 'Count the boathouses. Number 4 has the round window.'],
    taken: [13, 14, 15, 18, 19],
  },
  {
    id: 'glasshouse',
    name: 'The Glasshouse',
    kind: 'House',
    stop: 'quillmere',
    walk: 18,
    path: 'One hill, paved',
    sleeps: 2,
    beds: '1 double bed',
    price: 156,
    rating: 4.8,
    reviews: 39,
    facilities: ['wifi', 'kitchen', 'desk', 'step-free'],
    text: 'Once full of lemon trees, now with a bed in the middle. Blinds keep it cool and dark when you want that.',
    host: 'Ines Marrow',
    steps: ['Walk through the village to the church.', 'Take Garden Lane up the hill.', 'The glasshouse is behind the brick wall. The gate is open.'],
    taken: [14, 15, 16],
  },
  {
    id: 'reed-barge',
    name: 'Reed Barge',
    kind: 'Boat',
    stop: 'quillmere',
    walk: 7,
    path: 'Flat, wooden deck',
    sleeps: 2,
    beds: '1 double bed',
    price: 99,
    rating: 4.5,
    reviews: 62,
    facilities: ['kitchen', 'stove', 'bikes'],
    text: 'A flat boat that stays where it is, deep in the reeds. It moves a little when the wind does. Ducks at breakfast.',
    host: 'Ines Marrow',
    steps: ['Leave the station on the lake side.', 'Take the wooden deck on your left.', 'Walk to the end. The barge has a gray roof.'],
    taken: [20, 21, 22, 23],
  },
  {
    id: 'lamp-cottage',
    name: 'Lamp Cottage',
    kind: 'House',
    stop: 'orsel-bay',
    walk: 22,
    path: 'Two hills, gravel',
    sleeps: 6,
    beds: '2 double beds, 2 single beds',
    price: 188,
    rating: 4.9,
    reviews: 97,
    facilities: ['wifi', 'kitchen', 'stove', 'washer', 'pets'],
    text: 'Where the keeper of the light lived. The lamp still turns, but the shutters are thick. The whole bay is in front of you.',
    host: 'Maud Ellery',
    steps: ['Take the coast path from the platform.', 'Keep the sea on your left for 20 minutes.', 'Walk toward the light. The cottage is next to it.'],
    taken: [15, 16, 17],
  },
  {
    id: 'quay-flat',
    name: 'Quay House Flat',
    kind: 'Flat',
    stop: 'pellan-quay',
    walk: 4,
    path: 'Flat, cobbles',
    sleeps: 3,
    beds: '1 double bed, 1 sofa bed',
    price: 112,
    rating: 4.4,
    reviews: 45,
    facilities: ['wifi', 'kitchen', 'washer', 'desk'],
    text: 'Two rooms above the harbor. The boats leave early, and you can watch them from bed. Bread and coffee are next door.',
    host: 'Tobias Renn',
    steps: ['Walk straight out of the station to the water.', 'Turn right along the quay.', 'Press the top bell of the narrowest house.'],
    taken: [21, 22, 29],
  },
];

export const getStop = (id: string) => stops.find((stop) => stop.id === id) ?? stops[0];
export const getStay = (id: string) => stays.find((stay) => stay.id === id);
