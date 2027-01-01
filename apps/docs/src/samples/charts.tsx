/* The live examples on the page of Charts. Its pairs use the numbers too. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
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
} from '../../../../packages/components/src/Charts';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

export const countries = [
  { country: 'Spain', orders: 42 },
  { country: 'Japan', orders: 31 },
  { country: 'Brazil', orders: 27 },
  { country: 'Kenya', orders: 18 },
  { country: 'Canada', orders: 12 },
];

export const months = [
  { month: '2026-01', spain: 30, japan: 22, kenya: 12 },
  { month: '2026-02', spain: 34, japan: 20, kenya: 15 },
  { month: '2026-03', spain: 42, japan: 28, kenya: 14 },
  { month: '2026-04', spain: 48, japan: 31, kenya: 18 },
  { month: '2026-05', spain: 46, japan: 33, kenya: 22 },
  { month: '2026-06', spain: 58, japan: 36, kenya: 25 },
];

export const three = [
  { key: 'spain', name: 'Spain' },
  { key: 'japan', name: 'Japan' },
  { key: 'kenya', name: 'Kenya' },
];

const sources = [
  { source: 'A friend', customers: 52 },
  { source: 'Search', customers: 30 },
  { source: 'Social media', customers: 24 },
  { source: 'An event', customers: 14 },
];

export const uploads = Array.from({ length: 48 }, (_, i) => {
  const size = [1220, 1040, 1130][i % 3] + ((i * 37) % 60) - 30;
  return {
    name: `Upload ${i + 1}`,
    kind: ['Video', 'Photo album', 'Backup'][i % 3],
    size,
    seconds: Number((size / 125 + ((i * 13) % 17) / 8).toFixed(1)),
  };
});

const money = [
  { step: 'Orders', amount: 4200, total: true },
  { step: 'Subscriptions', amount: 1350 },
  { step: 'Shipping', amount: -1100 },
  { step: 'Rent', amount: -2200 },
  { step: 'Left over', total: true },
];

const storage = [
  { folder: 'Trips', kind: 'Videos', gigabytes: 120 },
  { folder: 'Meetings', kind: 'Videos', gigabytes: 84 },
  { folder: 'Lessons', kind: 'Videos', gigabytes: 46 },
  { folder: 'Family', kind: 'Photos', gigabytes: 74 },
  { folder: 'Work', kind: 'Photos', gigabytes: 31 },
  { folder: 'Reports', kind: 'Documents', gigabytes: 58 },
  { folder: 'Invoices', kind: 'Documents', gigabytes: 40 },
  { folder: 'Contracts', kind: 'Documents', gigabytes: 14 },
];

const visits = [
  { from: 'Website', to: 'Free trial', people: 140 },
  { from: 'A friend', to: 'Free trial', people: 90 },
  { from: 'Free trial', to: 'Paid plan', people: 120 },
  { from: 'Free trial', to: 'Left', people: 110 },
  { from: 'A friend', to: 'Paid plan', people: 35 },
];

const popular = [
  { month: '2026-01', spain: 30, japan: 22, kenya: 12, brazil: 8 },
  { month: '2026-02', spain: 34, japan: 31, kenya: 15, brazil: 9 },
  { month: '2026-03', spain: 33, japan: 38, kenya: 14, brazil: 20 },
  { month: '2026-04', spain: 38, japan: 35, kenya: 18, brazil: 27 },
  { month: '2026-05', spain: 40, japan: 33, kenya: 22, brazil: 29 },
];

/* ─── One for each type ──────────────────────────────────────────────────────── */

export function Orders(): React.ReactElement {
  return (
    <LineChart
      title="Orders by country"
      summary="Orders grew in all three countries from January to June, and most of all in Spain."
      data={months}
      x="month"
      xName="Month"
      y={three}
      unit="orders"
    />
  );
}

export function Bars(): React.ReactElement {
  return (
    <BarChart
      title="Orders in March"
      summary="Most orders come from Spain."
      data={countries}
      x="country"
      xName="Country"
      y={{ key: 'orders', name: 'Orders' }}
      direction="sideways"
      order="most-first"
      unit="orders"
    />
  );
}

export function Lines(): React.ReactElement {
  return (
    <LineChart
      title="Orders in half a year"
      summary="Orders are growing in every country."
      data={months}
      x="month"
      xName="Month"
      y={three}
      unit="orders"
    />
  );
}

export function Areas(): React.ReactElement {
  return (
    <AreaChart
      title="All orders"
      summary="We passed 100 orders in May."
      data={months}
      x="month"
      xName="Month"
      y={three}
      unit="orders"
    />
  );
}

export function Pie(): React.ReactElement {
  return (
    <PieChart
      title="How people found us"
      summary="Almost half came through a friend."
      data={sources}
      x="source"
      xName="Source"
      y={{ key: 'customers', name: 'Customers' }}
    />
  );
}

export function SmallLine(): React.ReactElement {
  return (
    <p>
      58 orders in June <Sparkline values={[30, 34, 42, 48, 46, 58]} />
    </p>
  );
}

export function UploadTimes(): React.ReactElement {
  return (
    <Histogram
      title="How long uploads take"
      summary="Most uploads take 9 to 11 seconds."
      data={uploads}
      x="seconds"
      xName="Seconds"
      unit="uploads"
    />
  );
}

export function UploadSizes(): React.ReactElement {
  return (
    <ScatterChart
      title="File size and upload time"
      summary="Larger files take longer."
      data={uploads}
      x="size"
      xName="Size (MB)"
      y="seconds"
      yName="Seconds"
      group="kind"
      name="name"
    />
  );
}

export function Money(): React.ReactElement {
  return (
    <WaterfallChart
      title="Our March money"
      summary="Rent took the largest part, and we kept €2,250."
      data={money}
      x="step"
      xName="Step"
      y={{ key: 'amount', name: 'Amount' }}
      format={{ style: 'currency', currency: 'EUR' }}
    />
  );
}

export function Storage(): React.ReactElement {
  return (
    <TreemapChart
      title="Storage by folder"
      summary="Videos take up more than half of the storage."
      data={storage}
      x="folder"
      xName="Folder"
      y={{ key: 'gigabytes', name: 'Gigabytes' }}
      group="kind"
      groupName="Kind"
      unit="GB"
    />
  );
}

export function Flow(): React.ReactElement {
  return (
    <SankeyChart
      title="From first visit to paid plan"
      summary="Almost half of the people leave after a free trial."
      data={visits}
      from="from"
      fromName="From"
      to="to"
      toName="To"
      y={{ key: 'people', name: 'People' }}
      unit="people"
    />
  );
}

export function Ranking(): React.ReactElement {
  return (
    <RankingChart
      title="Countries with the most orders"
      summary="Japan was first in March, and Spain won it back."
      data={popular}
      x="month"
      xName="Month"
      y={[...three, { key: 'brazil', name: 'Brazil' }]}
      unit="orders"
    />
  );
}

/* ─── States ─────────────────────────────────────────────────────────────────── */

const orders = { x: 'country', xName: 'Country', y: { key: 'orders', name: 'Orders' }, size: 'small', unit: 'orders' } as const;

export function ChartStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        { name: 'Loading', sample: <BarChart {...orders} title="Orders in April" summary="The numbers are on their way." data={[]} loading /> },
        { name: 'Loading again', sample: <BarChart {...orders} title="Orders in May" summary="Most orders come from Spain." data={countries} loading /> },
        { name: 'Empty', sample: <BarChart {...orders} title="Orders in July" summary="July starts tomorrow." data={[]} /> },
        { name: 'Error', sample: <BarChart {...orders} title="Orders in August" summary="Try again in a moment." data={[]} error /> },
      ]}
    />
  );
}

/* ─── A page with a few of them ──────────────────────────────────────────────── */

const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, index) => ({
  day,
  asked: [38, 31, 29, 34, 24][index],
  answered: [30, 33, 30, 32, 28][index],
}));
const topics = [
  { topic: 'Invoices', questions: 61 },
  { topic: 'Signing in', questions: 44 },
  { topic: 'Sharing files', questions: 32 },
  { topic: 'Other questions', questions: 19 },
];

/** The week of a support team: one number, then two charts. */
export function SupportWeek({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const time = isNarrow ? 'this week' : 'last week';
  return (
    <Box isContainer>
      <Stack gap="spacing-component-xlarge">
        <Stack gap="spacing-component-xsmall">
          <Paragraph size="small" color="color-text-subtle">
            Questions {time}
          </Paragraph>
          <Inline gap="spacing-component-medium">
            <Label size="large">156</Label>
            <Sparkline values={week.map(({ asked }) => asked)} />
          </Inline>
        </Stack>
        <Grid columns={isNarrow ? 1 : { base: 1, medium: 2 }} gap="spacing-component-xlarge">
          <LineChart
            title={`Asked and answered ${time}`}
            summary="From Tuesday to Friday, we caught up a little."
            data={week}
            x="day"
            xName="Day"
            y={[
              { key: 'asked', name: 'Asked' },
              { key: 'answered', name: 'Answered' },
            ]}
            unit="questions"
            size="small"
          />
          <BarChart
            title={`What people asked ${time}`}
            summary="More than a third is about invoices."
            data={topics}
            x="topic"
            xName="Topic"
            y={{ key: 'questions', name: 'Questions' }}
            direction="sideways"
            unit="questions"
          />
        </Grid>
      </Stack>
    </Box>
  );
}
