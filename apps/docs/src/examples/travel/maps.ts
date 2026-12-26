import type { StopId } from './stays';

export interface Point {
  x: number;
  y: number;
}

/** The size of every map, before people zoom in. */
export const MAP_WIDTH = 640;
export const MAP_HEIGHT = 440;

export interface MapDrawing {
  water: string;
  green: string;
  streets: string;
  rail: string;
  /** Houses, as the top left corner of a small block. */
  houses: Point[];
  station: Point;
}

const block = (left: number, top: number, columns: number, rows: number): Point[] =>
  Array.from({ length: columns * rows }, (_, i) => ({ x: left + (i % columns) * 26, y: top + Math.floor(i / columns) * 24 }));

/** Maps of places that don't exist, one for each stop. */
export const maps: Record<StopId, MapDrawing> = {
  tarrow: {
    water: 'M0 360c120-40 220 10 330-10s200-50 310-20v110H0z',
    green: 'M340 30h270v150H340zM30 40h120v90H30z',
    streets: 'M0 250h640M180 0v440M320 250V60M320 150h250M470 250v-100M180 120h140',
    rail: 'M0 290c200-10 420 10 640-20',
    houses: [...block(196, 176, 4, 2), ...block(60, 176, 4, 2), ...block(500, 196, 4, 1), ...block(200, 60, 4, 2)],
    station: { x: 232, y: 284 },
  },
  'low-brennick': {
    water: 'M380 0c30 90-60 130-40 220s90 120 60 220h90c20-100-50-140-60-220s70-130 50-220z',
    green: 'M20 260h200v150H20zM520 30h110v170H520z',
    streets: 'M0 230h640M130 0v230M250 230V20M540 440V230M130 90h120M250 330V230',
    rail: 'M0 200c200 10 420-20 640 0',
    houses: [...block(146, 110, 4, 3), ...block(20, 60, 4, 4), ...block(558, 250, 3, 4), ...block(268, 40, 3, 3)],
    station: { x: 200, y: 204 },
  },
  quillmere: {
    water: 'M0 290c80-30 160 10 250 0s150-60 240-40 100 20 150 0v190H0z',
    green: 'M430 20h190v110H430zM20 30h90v100H20z',
    streets: 'M0 170h640M140 0v250M290 170V20M400 230V20M400 80h60M140 250c60 10 90 0 130-4s120-50 220-40M290 90H140',
    rail: 'M0 130c180 20 420 10 640-20',
    houses: [...block(156, 186, 5, 2), ...block(306, 30, 3, 3), ...block(156, 26, 5, 2), ...block(30, 186, 4, 2), ...block(470, 186, 5, 1)],
    station: { x: 190, y: 142 },
  },
  'orsel-bay': {
    water: 'M0 0h640v130c-90 40-150-10-240 20s-120 90-210 80S70 180 0 220z',
    green: 'M250 330h360v90H250zM480 180h140v90H480z',
    streets: 'M0 310h640M120 440V310M120 310c80-60 150-50 220-90s160-60 280-30M380 310v130',
    rail: 'M0 350c200-20 420 0 640-10',
    houses: [...block(20, 246, 3, 2), ...block(136, 372, 4, 2), ...block(20, 372, 3, 2), ...block(400, 270, 5, 1)],
    station: { x: 100, y: 342 },
  },
  'pellan-quay': {
    water: 'M640 440H300c-20-60 40-90 30-140s60-70 110-60 60-90 200-80z',
    green: 'M20 20h130v110H20z',
    streets: 'M0 220h320M170 0v440M320 220c10-60 70-50 110-50s80-90 210-90M320 220c10 60-50 100-50 220M170 100h260v70',
    rail: 'M0 260h240',
    houses: [...block(186, 116, 5, 3), ...block(20, 146, 5, 2), ...block(186, 296, 3, 4), ...block(20, 290, 5, 4), ...block(446, 60, 5, 1)],
    station: { x: 240, y: 248 },
  },
};

/** The walk from the platform to the door. The last point is the stay. */
export const walks: Record<string, Point[]> = {
  'signal-box': [
    { x: 232, y: 284 },
    { x: 232, y: 250 },
    { x: 318, y: 250 },
  ],
  'orchard-cabin': [
    { x: 232, y: 284 },
    { x: 232, y: 250 },
    { x: 320, y: 250 },
    { x: 320, y: 150 },
    { x: 440, y: 150 },
    { x: 452, y: 96 },
  ],
  'mill-loft': [
    { x: 200, y: 204 },
    { x: 200, y: 230 },
    { x: 440, y: 230 },
    { x: 446, y: 270 },
  ],
  'old-carriage': [
    { x: 200, y: 204 },
    { x: 100, y: 206 },
    { x: 84, y: 260 },
    { x: 110, y: 300 },
  ],
  boathouse: [
    { x: 190, y: 142 },
    { x: 140, y: 170 },
    { x: 140, y: 250 },
    { x: 270, y: 246 },
    { x: 350, y: 222 },
    { x: 440, y: 206 },
    { x: 452, y: 240 },
  ],
  glasshouse: [
    { x: 190, y: 142 },
    { x: 200, y: 170 },
    { x: 400, y: 170 },
    { x: 400, y: 80 },
    { x: 500, y: 76 },
  ],
  'reed-barge': [
    { x: 190, y: 142 },
    { x: 140, y: 170 },
    { x: 140, y: 250 },
    { x: 96, y: 300 },
  ],
  'lamp-cottage': [
    { x: 100, y: 342 },
    { x: 120, y: 310 },
    { x: 206, y: 262 },
    { x: 340, y: 220 },
    { x: 470, y: 184 },
    { x: 560, y: 160 },
  ],
  'quay-flat': [
    { x: 240, y: 248 },
    { x: 300, y: 220 },
    { x: 324, y: 220 },
    { x: 330, y: 190 },
    { x: 380, y: 172 },
  ],
};

export const getDoor = (stayId: string): Point => walks[stayId][walks[stayId].length - 1];
