import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  AreaChart,
  BarChart,
  Histogram,
  LineChart,
  PieChart,
  ScatterChart,
  Sparkline,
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

/* ─── States ─────────────────────────────────────────────────────────────────── */

export const AsTable: Story = { args: { ...byClass, defaultView: 'table' } };
export const Loading: Story = { args: { data: [], loading: true } };
export const LoadingAgain: Story = { args: { loading: true } };
export const Empty: Story = { args: { data: [] } };
export const WentWrong: Story = { args: { data: [], error: true } };
