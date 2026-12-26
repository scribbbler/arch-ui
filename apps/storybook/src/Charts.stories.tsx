import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  AreaChart,
  BarChart,
  Histogram,
  LineChart,
  PieChart,
  RankingChart,
  SankeyChart,
  ScatterChart,
  Sparkline,
  TreemapChart,
  WaterfallChart,
} from '@superuikit/components';

/* ─── Data ───────────────────────────────────────────────────────────────────── */

const classes = [
  { class: 'Wheel throwing', bookings: 42 },
  { class: 'Hand building', bookings: 31 },
  { class: 'Kids’ club', bookings: 27 },
  { class: 'Glazing', bookings: 18 },
  { class: 'Raku', bookings: 12 },
];
const months = [
  { month: '2026-01', wheel: 30, hand: 22, glazing: 12 },
  { month: '2026-02', wheel: 34, hand: 20, glazing: 15 },
  { month: '2026-03', wheel: 42, hand: 28, glazing: 14 },
  { month: '2026-04', wheel: 48, hand: 31, glazing: 18 },
  { month: '2026-05', wheel: 46, hand: 33, glazing: 22 },
  { month: '2026-06', wheel: 58, hand: 36, glazing: 25 },
];
const groups = [
  { key: 'wheel', name: 'Wheel throwing' },
  { key: 'hand', name: 'Hand building' },
  { key: 'glazing', name: 'Glazing' },
];
const clays = ['Stoneware', 'Porcelain', 'Earthenware', 'Raku', 'Paper clay', 'Terracotta', 'Bone china', 'Fire clay', 'Ball clay', 'Kaolin'];
const clayByMonth = months.map(({ month }, i) => ({
  month,
  ...Object.fromEntries(clays.map((clay, j) => [clay, 20 + ((i * 7 + j * 11) % 23)])),
}));
const sources = [
  { source: 'A friend', members: 52 },
  { source: 'Walked past', members: 30 },
  { source: 'Search', members: 24 },
  { source: 'Open day', members: 14 },
];
const firings = Array.from({ length: 48 }, (_, i) => {
  const temperature = [1220, 1040, 1130][i % 3] + ((i * 37) % 60) - 30;
  return {
    name: `Firing ${i + 1}`,
    clay: ['Stoneware', 'Earthenware', 'Porcelain'][i % 3],
    temperature,
    hours: Number((temperature / 125 + ((i * 13) % 17) / 8).toFixed(1)),
    pieces: 5 + ((i * 29) % 60),
  };
});
const money = [
  { step: 'Class fees', amount: 4200, total: true },
  { step: 'Shop sales', amount: 1350 },
  { step: 'Clay', amount: -1100 },
  { step: 'Rent', amount: -2200 },
  { step: 'Left over', total: true },
];
const clayInStock = [
  { clay: 'Speckled', family: 'Stoneware', kilos: 120 },
  { clay: 'Toasted', family: 'Stoneware', kilos: 84 },
  { clay: 'Dark', family: 'Stoneware', kilos: 46 },
  { clay: 'White', family: 'Porcelain', kilos: 74 },
  { clay: 'Translucent', family: 'Porcelain', kilos: 31 },
  { clay: 'Red', family: 'Earthenware', kilos: 58 },
  { clay: 'Terracotta', family: 'Earthenware', kilos: 40 },
  { clay: 'Buff', family: 'Earthenware', kilos: 14 },
];
const visits = [
  { from: 'Website', to: 'Trial class', people: 140 },
  { from: 'A friend', to: 'Trial class', people: 90 },
  { from: 'Walked past', to: 'Trial class', people: 45 },
  { from: 'Website', to: 'Course', people: 30 },
  { from: 'A friend', to: 'Course', people: 35 },
  { from: 'Trial class', to: 'Course', people: 130 },
  { from: 'Trial class', to: 'Left', people: 145 },
  { from: 'Course', to: 'Member', people: 110 },
  { from: 'Course', to: 'Left', people: 85 },
];
const popular = [
  { month: '2026-01', wheel: 30, hand: 22, glazing: 12, raku: 25, kids: 8 },
  { month: '2026-02', wheel: 34, hand: 31, glazing: 15, raku: 12, kids: 9 },
  { month: '2026-03', wheel: 33, hand: 38, glazing: 14, raku: 14, kids: 20 },
  { month: '2026-04', wheel: 38, hand: 38, glazing: 18, raku: 9, kids: 27 },
  { month: '2026-05', wheel: 40, hand: 33, glazing: 22, raku: null, kids: 29 },
  { month: '2026-06', wheel: 58, hand: 36, glazing: 25, raku: 30, kids: 24 },
];
const euros = { style: 'currency', currency: 'EUR' } as const;

const meta = {
  title: 'Data and Tables/Charts',
  component: BarChart,
  args: {
    title: 'Classes booked',
    summary: 'Wheel throwing is the most popular class, with 42 bookings.',
    data: classes,
    x: 'class',
    y: 'bookings',
    unit: 'bookings',
  },
  argTypes: {
    layout: { control: 'select', options: ['grouped', 'stacked', 'percent'] },
    direction: { control: 'select', options: ['upright', 'sideways'] },
    order: { control: 'select', options: ['data', 'most-first', 'least-first'] },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    loading: { control: 'boolean' },
  },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Bars ───────────────────────────────────────────────────────────────────── */

export const Default: Story = {};

export const SidewaysAndOrdered: Story = { args: { direction: 'sideways', order: 'most-first' } };

const byClass = { title: 'Bookings by class', summary: 'Every class grew from January to June.', data: months, x: 'month', y: groups };
export const Grouped: Story = { args: byClass };
export const Stacked: Story = { args: { ...byClass, layout: 'stacked' } };
export const Percent: Story = { args: { ...byClass, layout: 'percent' } };

export const TooManyGroups: Story = {
  args: { title: 'Clay used', summary: 'The last groups are added up as “Other”.', data: clayByMonth, x: 'month', y: clays, unit: 'kg', layout: 'stacked' },
};

/* ─── The other charts ───────────────────────────────────────────────────────── */

export const Lines: Story = { render: () => <LineChart {...byClass} unit="bookings" /> };

export const MissingNumbers: Story = {
  render: () => (
    <LineChart
      title="Visitors"
      summary="We were closed on 3, 5 and 6 March."
      data={[12, 15, null, 18, null, null, 20, 24].map((visitors, i) => ({ day: `2026-03-0${i + 1}`, visitors }))}
      x="day"
      y="visitors"
    />
  ),
};

export const Areas: Story = { render: () => <AreaChart {...byClass} unit="bookings" /> };
export const PercentAreas: Story = { render: () => <AreaChart {...byClass} layout="percent" /> };

const found = { title: 'How people found us', summary: 'Almost half came through a friend.', data: sources, x: 'source', y: 'members' };
export const Donut: Story = { render: () => <PieChart {...found} /> };
export const Pie: Story = { render: () => <PieChart {...found} shape="pie" /> };

export const SparklineNextToANumber: Story = {
  render: () => (
    <p>
      58 bookings in June <Sparkline values={months.map((row) => row.wheel)} />
    </p>
  ),
};

export const HistogramOfHours: Story = {
  render: () => <Histogram title="How long firings take" summary="Most firings take 9 to 11 hours." data={firings} x="hours" unit="firings" />,
};

const scatter = {
  title: 'Firing time and temperature',
  summary: 'Hotter firings take longer.',
  data: firings,
  x: 'temperature',
  xName: 'Temperature (°C)',
  y: 'hours',
  yName: 'Hours',
  group: 'clay',
  name: 'name',
};
export const Scatter: Story = { render: () => <ScatterChart {...scatter} /> };
export const Bubbles: Story = {
  render: () => <ScatterChart {...scatter} data={firings.slice(0, 24)} bubble="pieces" bubbleName="Pieces in the kiln" />,
};

export const Waterfall: Story = {
  render: () => (
    <WaterfallChart title="Our March money" summary="Rent took the largest part." data={money} x="step" y="amount" format={euros} />
  ),
};

const stock = { title: 'Clay in stock', summary: 'Stoneware takes up half of our shelves.', data: clayInStock, x: 'clay', y: 'kilos', unit: 'kg' };
export const Treemap: Story = { render: () => <TreemapChart {...stock} /> };
export const TreemapWithGroups: Story = { render: () => <TreemapChart {...stock} group="family" /> };

const flow = { title: 'From first visit to member', summary: 'A trial class is how most people find a course.', from: 'from', to: 'to', y: 'people', unit: 'people' };
export const Flow: Story = { render: () => <SankeyChart {...flow} data={visits} /> };
export const FlowThatGoesBack: Story = {
  render: () => <SankeyChart {...flow} summary="Some members take another trial class." data={[...visits, { from: 'Member', to: 'Trial class', people: 12 }]} />,
};

const ranking = {
  title: 'Most popular classes',
  summary: 'Hand building was first in March, and wheel throwing won it back.',
  data: popular,
  x: 'month',
  xName: 'Month',
  y: [...groups, { key: 'raku', name: 'Raku' }, { key: 'kids', name: 'Kids’ club' }],
  unit: 'bookings',
};
export const Ranking: Story = { render: () => <RankingChart {...ranking} /> };
export const RankingAsTable: Story = { render: () => <RankingChart {...ranking} defaultView="table" /> };

export const RankingWithTies: Story = {
  render: () => (
    <RankingChart
      title="Votes for twelve glazes"
      summary="In May, every glaze got two votes."
      data={['2026-03', '2026-04', '2026-05', '2026-06'].map((month, row) => ({
        month,
        ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`glaze${i + 1}`, row === 2 ? 2 : (i * 7 * (row + 2) + 3 * row) % 13])),
      }))}
      x="month"
      xName="Month"
      y={Array.from({ length: 12 }, (_, i) => ({ key: `glaze${i + 1}`, name: `Glaze ${i + 1}` }))}
      unit="votes"
    />
  ),
};

/* ─── States ─────────────────────────────────────────────────────────────────── */

export const AsTable: Story = { args: { ...byClass, defaultView: 'table' } };
export const Loading: Story = { args: { data: [], loading: true } };
export const LoadingAgain: Story = { args: { loading: true } };
export const Empty: Story = { args: { data: [] } };
export const WentWrong: Story = { args: { data: [], error: true } };
