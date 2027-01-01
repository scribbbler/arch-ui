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

const products = [
  { product: 'Chairs', orders: 42 },
  { product: 'Lamps', orders: 31 },
  { product: 'Cushions', orders: 27 },
  { product: 'Desks', orders: 18 },
  { product: 'Rugs', orders: 12 },
];
const months = [
  { month: '2026-01', chairs: 30, lamps: 22, desks: 12 },
  { month: '2026-02', chairs: 34, lamps: 20, desks: 15 },
  { month: '2026-03', chairs: 42, lamps: 28, desks: 14 },
  { month: '2026-04', chairs: 48, lamps: 31, desks: 18 },
  { month: '2026-05', chairs: 46, lamps: 33, desks: 22 },
  { month: '2026-06', chairs: 58, lamps: 36, desks: 25 },
];
const groups = [
  { key: 'chairs', name: 'Chairs' },
  { key: 'lamps', name: 'Lamps' },
  { key: 'desks', name: 'Desks' },
];
const teams = ['Support', 'Product', 'Design', 'Research', 'Marketing', 'Training', 'Billing', 'Finance', 'Accounts', 'Legal'];
const storageByMonth = months.map(({ month }, i) => ({
  month,
  ...Object.fromEntries(teams.map((team, j) => [team, 20 + ((i * 7 + j * 11) % 23)])),
}));
const sources = [
  { source: 'A friend', members: 52 },
  { source: 'An ad', members: 30 },
  { source: 'Search', members: 24 },
  { source: 'Newsletter', members: 14 },
];
const deliveries = Array.from({ length: 48 }, (_, i) => {
  const distance = [1220, 1040, 1130][i % 3] + ((i * 37) % 60) - 30;
  return {
    name: `Delivery ${i + 1}`,
    region: ['North', 'South', 'West'][i % 3],
    distance,
    hours: Number((distance / 125 + ((i * 13) % 17) / 8).toFixed(1)),
    boxes: 5 + ((i * 29) % 60),
  };
});
const money = [
  { step: 'Subscriptions', amount: 4200, total: true },
  { step: 'Shop sales', amount: 1350 },
  { step: 'Supplies', amount: -1100 },
  { step: 'Rent', amount: -2200 },
  { step: 'Left over', total: true },
];
const folders = [
  { folder: 'Products', kind: 'Photos', size: 120 },
  { folder: 'Events', kind: 'Photos', size: 84 },
  { folder: 'People', kind: 'Photos', size: 46 },
  { folder: 'Tutorials', kind: 'Videos', size: 74 },
  { folder: 'Ads', kind: 'Videos', size: 31 },
  { folder: 'Invoices', kind: 'Documents', size: 58 },
  { folder: 'Reports', kind: 'Documents', size: 40 },
  { folder: 'Notes', kind: 'Documents', size: 14 },
];
const visits = [
  { from: 'Website', to: 'Free trial', people: 140 },
  { from: 'A friend', to: 'Free trial', people: 90 },
  { from: 'An ad', to: 'Free trial', people: 45 },
  { from: 'Website', to: 'Paid plan', people: 30 },
  { from: 'A friend', to: 'Paid plan', people: 35 },
  { from: 'Free trial', to: 'Paid plan', people: 130 },
  { from: 'Free trial', to: 'Left', people: 145 },
  { from: 'Paid plan', to: 'Yearly plan', people: 110 },
  { from: 'Paid plan', to: 'Left', people: 85 },
];
const popular = [
  { month: '2026-01', chairs: 30, lamps: 22, desks: 12, rugs: 25, cushions: 8 },
  { month: '2026-02', chairs: 34, lamps: 31, desks: 15, rugs: 12, cushions: 9 },
  { month: '2026-03', chairs: 33, lamps: 38, desks: 14, rugs: 14, cushions: 20 },
  { month: '2026-04', chairs: 38, lamps: 38, desks: 18, rugs: 9, cushions: 27 },
  { month: '2026-05', chairs: 40, lamps: 33, desks: 22, rugs: null, cushions: 29 },
  { month: '2026-06', chairs: 58, lamps: 36, desks: 25, rugs: 30, cushions: 24 },
];
const euros = { style: 'currency', currency: 'EUR' } as const;

const meta = {
  title: 'Data and Tables/Charts',
  component: BarChart,
  args: {
    title: 'Orders by product',
    summary: 'Chairs sell the most, with 42 orders.',
    data: products,
    x: 'product',
    y: 'orders',
    unit: 'orders',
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

const byProduct = { title: 'Orders by month', summary: 'Every product grew from January to June.', data: months, x: 'month', y: groups };
export const Grouped: Story = { args: byProduct };
export const Stacked: Story = { args: { ...byProduct, layout: 'stacked' } };
export const Percent: Story = { args: { ...byProduct, layout: 'percent' } };

export const TooManyGroups: Story = {
  args: { title: 'Storage used by team', summary: 'The last groups are added up as “Other”.', data: storageByMonth, x: 'month', y: teams, unit: 'GB', layout: 'stacked' },
};

/* ─── The other charts ───────────────────────────────────────────────────────── */

export const Lines: Story = { render: () => <LineChart {...byProduct} unit="orders" /> };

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

export const Areas: Story = { render: () => <AreaChart {...byProduct} unit="orders" /> };
export const PercentAreas: Story = { render: () => <AreaChart {...byProduct} layout="percent" /> };

const found = { title: 'How people found us', summary: 'Almost half came through a friend.', data: sources, x: 'source', y: 'members' };
export const Donut: Story = { render: () => <PieChart {...found} /> };
export const Pie: Story = { render: () => <PieChart {...found} shape="pie" /> };

export const SparklineNextToANumber: Story = {
  render: () => (
    <p>
      58 orders in June <Sparkline values={months.map((row) => row.chairs)} />
    </p>
  ),
};

export const HistogramOfHours: Story = {
  render: () => <Histogram title="How long deliveries take" summary="Most deliveries take 9 to 11 hours." data={deliveries} x="hours" unit="deliveries" />,
};

const scatter = {
  title: 'Delivery time and distance',
  summary: 'Longer distances take more time.',
  data: deliveries,
  x: 'distance',
  xName: 'Distance (km)',
  y: 'hours',
  yName: 'Hours',
  group: 'region',
  name: 'name',
};
export const Scatter: Story = { render: () => <ScatterChart {...scatter} /> };
export const Bubbles: Story = {
  render: () => <ScatterChart {...scatter} data={deliveries.slice(0, 24)} bubble="boxes" bubbleName="Boxes in the van" />,
};

export const Waterfall: Story = {
  render: () => (
    <WaterfallChart title="Our March money" summary="Rent took the largest part." data={money} x="step" y="amount" format={euros} />
  ),
};

const stock = { title: 'Storage used', summary: 'Photos take up more than half of our storage.', data: folders, x: 'folder', y: 'size', unit: 'GB' };
export const Treemap: Story = { render: () => <TreemapChart {...stock} /> };
export const TreemapWithGroups: Story = { render: () => <TreemapChart {...stock} group="kind" /> };

const flow = { title: 'From first visit to yearly plan', summary: 'Most people try it for free before they pay.', from: 'from', to: 'to', y: 'people', unit: 'people' };
export const Flow: Story = { render: () => <SankeyChart {...flow} data={visits} /> };
export const FlowThatGoesBack: Story = {
  render: () => <SankeyChart {...flow} summary="Some people go back to a free trial." data={[...visits, { from: 'Yearly plan', to: 'Free trial', people: 12 }]} />,
};

const ranking = {
  title: 'Most popular products',
  summary: 'Lamps were first in March, and chairs won it back.',
  data: popular,
  x: 'month',
  xName: 'Month',
  y: [...groups, { key: 'rugs', name: 'Rugs' }, { key: 'cushions', name: 'Cushions' }],
  unit: 'orders',
};
export const Ranking: Story = { render: () => <RankingChart {...ranking} /> };
export const RankingAsTable: Story = { render: () => <RankingChart {...ranking} defaultView="table" /> };

export const RankingWithTies: Story = {
  render: () => (
    <RankingChart
      title="Votes for twelve ideas"
      summary="In May, every idea got two votes."
      data={['2026-03', '2026-04', '2026-05', '2026-06'].map((month, row) => ({
        month,
        ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`idea${i + 1}`, row === 2 ? 2 : (i * 7 * (row + 2) + 3 * row) % 13])),
      }))}
      x="month"
      xName="Month"
      y={Array.from({ length: 12 }, (_, i) => ({ key: `idea${i + 1}`, name: `Idea ${i + 1}` }))}
      unit="votes"
    />
  ),
};

/* ─── States ─────────────────────────────────────────────────────────────────── */

/** In a small card. The button would take more room than it is worth, and screen readers still get the table. */
export const SmallWithoutButton: Story = {
  args: { ...byProduct, size: 'small', hideTableButton: true },
  decorators: [(Story) => <div style={{ maxInlineSize: '20rem' }}><Story /></div>],
};

/** No room beside the title: the button starts at the edge, like the words above it. */
export const NarrowWithButton: Story = {
  args: { ...byProduct, title: 'Orders of everything we sell', size: 'small' },
  decorators: [(Story) => <div style={{ maxInlineSize: '14rem' }}><Story /></div>],
};

export const AsTable: Story = { args: { ...byProduct, defaultView: 'table' } };
export const Loading: Story = { args: { data: [], loading: true } };
export const LoadingAgain: Story = { args: { loading: true } };
export const Empty: Story = { args: { data: [] } };
export const WentWrong: Story = { args: { data: [], error: true } };
