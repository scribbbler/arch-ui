import React from 'react';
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
  type ChartSeries,
} from '../../../../packages/components/src/Charts';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { countries, months, three, uploads } from '../samples/charts';
import '../samples/charts.css';

const TEAMS = ['Sales', 'Support', 'Design', 'Finance', 'Legal', 'Marketing', 'Research'];
const storageByMonth: Record<string, string | number>[] = months.map(({ month }, i) => ({
  month,
  ...Object.fromEntries(TEAMS.map((team, j) => [team, 20 + ((i * 7 + j * 11) % 23)])),
}));
const storageInJune = TEAMS.map((team) => ({ team, used: storageByMonth[5][team] }));

const inMarch = { data: countries, x: 'country', xName: 'Country', y: { key: 'orders', name: 'Orders' }, size: 'small' } as const;

const MOUNTAINS = [
  { mountain: 'Mont Blanc', meters: 4806 },
  { mountain: 'Ben Nevis', meters: 1345 },
  { mountain: 'Etna', meters: 3403 },
];
const mountains = { data: MOUNTAINS, x: 'mountain', xName: 'Mountain', y: { key: 'meters', name: 'Height' }, unit: 'm', size: 'small' } as const;

const CLOSE = [
  { month: '2026-01', spain: 41, japan: 40 },
  { month: '2026-02', spain: 40, japan: 41 },
  { month: '2026-03', spain: 42, japan: 41 },
];
const close = { data: CLOSE, x: 'month', xName: 'Month', y: three.slice(0, 2), unit: 'orders', size: 'small' } as const;

const BRANCHES = ['North', 'South', 'East', 'West', 'Harbor', 'Station', 'Airport', 'Market', 'Park', 'Bridge', 'Hill'];
const visitorsByMonth = months.map(({ month }, i) => ({
  month,
  ...Object.fromEntries(BRANCHES.map((branch, j) => [branch, 90 - ((j * 13) % 70) + ((i * (j + 3) * 5) % 24)])),
}));
const visitors = { title: 'Visitors by branch', data: visitorsByMonth, x: 'month', xName: 'Month', unit: 'visitors', size: 'small' } as const;

/* How long 400 people waited for an answer. Most waited about 8 minutes. */
const WAITS = Array.from({ length: 400 }, (_, i) => ({
  hour: 8 + ((i * 7) % 100) / 10,
  minutes: 3 + ((i * 13) % 6) + ((i * 29) % 7) + (i % 40 === 0 ? 14 : 0),
}));

const REQUESTS = TEAMS.slice(0, 6).map((team, i) => ({ team, requests: [21, 20, 22, 19, 20, 21][i] }));
const requests = { data: REQUESTS, x: 'team', xName: 'Team', y: { key: 'requests', name: 'Requests' }, size: 'small' } as const;

const SUPPLIES = [
  { item: 'Notebooks', sold: 21 },
  { item: 'Folders', sold: 19 },
  { item: 'Pens', sold: 20 },
];
const supplies = { data: SUPPLIES, x: 'item', xName: 'Item', y: { key: 'sold', name: 'Sold' }, size: 'small' } as const;

const BOOKS = [
  { subject: 'Biography', lent: 34 },
  { subject: 'Cooking', lent: 81 },
  { subject: 'Science fiction', lent: 58 },
  { subject: 'Local history', lent: 17 },
  { subject: 'Picture books', lent: 96 },
];
const books = {
  title: 'Books lent in May',
  data: BOOKS,
  x: 'subject',
  xName: 'Subject',
  y: { key: 'lent', name: 'Books' },
  unit: 'books',
  size: 'small',
} as const;

const COSTS = [
  { what: 'Tools', cost: 90 },
  { what: 'Rent', cost: 2200 },
  { what: 'Travel', cost: 240 },
  { what: 'Shipping', cost: 1100 },
  { what: 'Phones', cost: 150 },
];
const costs = { title: 'Where the money went', x: 'what', xName: 'What', y: { key: 'cost', name: 'Cost' }, size: 'small', shape: 'pie' } as const;

const SALES = [
  { quarter: 'Spring', books: 38, music: 22 },
  { quarter: 'Summer', books: 31, music: 29 },
  { quarter: 'Autumn', books: 44, music: 25 },
];
const sales = { title: 'Sales by department', data: SALES, x: 'quarter', xName: 'Season', unit: 'sales', size: 'small' } as const;

const ANSWERS = [
  { team: 'Design', rarely: 4, sometimes: 7, often: 9 },
  { team: 'Sales', rarely: 9, sometimes: 8, often: 3 },
];
const answers = {
  title: 'How often do you work from home?',
  summary: 'Designers do it more often than the sales team.',
  data: ANSWERS,
  x: 'team',
  xName: 'Team',
  y: [
    { key: 'rarely', name: 'Rarely' },
    { key: 'sometimes', name: 'Sometimes' },
    { key: 'often', name: 'Often' },
  ] satisfies ChartSeries[],
  layout: 'percent',
  direction: 'sideways',
  size: 'small',
} as const;

const showCounter = (may: number | null) =>
  function Counter() {
    return (
      <LineChart
        title="Visitors at the door"
        summary="The counter was broken in March."
        data={months.map(({ month, spain }, index) => ({ month, visitors: index === 2 ? may : spain * 4 }))}
        x="month"
        xName="Month"
        y={{ key: 'visitors', name: 'Visitors' }}
        size="small"
      />
    );
  };

const spark = <Sparkline values={[30, 34, 42, 48, 46, 58]} />;
const byCountry = { data: months, x: 'month', xName: 'Month', y: three, unit: 'orders', size: 'small' } as const;

const DAYS = ['−4°', '−2°', '0°', '+2°', '+4°'];

/** Our charts have no colors with a middle, so this is a drawing. */
const showDays = (colors: string[]) =>
  function Days() {
    return (
      <Stack gap="spacing-component-small">
        <Paragraph size="small">Colder or warmer than usual</Paragraph>
        <div className="docs-chart-days">
          {colors.map((color) => (
            <div key={color} className={`docs-chart-days__color ${color}`} />
          ))}
          {DAYS.map((day) => (
            <Paragraph key={day} size="small">
              {day}
            </Paragraph>
          ))}
        </div>
      </Stack>
    );
  };
const color = (name: string, isWeak = false) => `docs-chart-days__color--${name}${isWeak ? ' docs-chart-days__color--weak' : ''}`;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: {
        show: () => <BarChart {...inMarch} title="Orders in March" summary="Most orders come from Spain." unit="orders" />,
        reason: 'Each country has a bar of its own, and Spain has the longest.',
      },
      dont: {
        show: () => <LineChart {...inMarch} title="Orders in March" summary="Is this going down?" unit="orders" />,
        reason: 'Countries have no order, so the line between them means nothing.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => <BarChart {...mountains} title="Three mountains" summary="Mont Blanc is the highest." />,
        reason: 'Bars compare heights that have nothing to do with each other.',
      },
      dont: {
        show: () => <PieChart {...mountains} title="Three mountains" summary="Mont Blanc is half of what?" />,
        reason: 'A pie shows parts of one whole. Three mountains don’t add up to anything.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => (
          <BarChart {...inMarch} title="Orders by country" summary="Spain has the most orders." direction="sideways" order="most-first" />
        ),
        reason: 'Each bar starts at zero, so people can compare them.',
      },
      dont: {
        show: () => <WaterfallChart {...inMarch} title="Orders by country" summary="Did we end with 130 orders?" />,
        reason: 'A waterfall goes from step to step. These countries don’t lead from one to the next.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => <Paragraph>120 people went from the free trial to a paid plan.</Paragraph>,
        reason: 'One number is quicker to read as text.',
      },
      dont: {
        show: () => (
          <SankeyChart
            title="Free trial to paid plan"
            summary="120 people went on."
            data={[{ from: 'Free trial', to: 'Paid plan', people: 120 }]}
            from="from"
            to="to"
            y="people"
            size="small"
          />
        ),
        reason: 'One band between two steps is a large picture of one number.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => <LineChart {...close} title="Orders this spring" summary="Spain and Japan have about the same." />,
        reason: 'The lines show how close the two countries are.',
      },
      dont: {
        show: () => <RankingChart {...close} title="Orders this spring" summary="Who is winning?" />,
        reason: 'They are one order apart. A ranking makes that look like a big change.',
      },
      hasBox: true,
    },
    {
      do: { show: () => <p>58 orders in June {spark}</p>, reason: 'The number says how many. The line says where it is going.' },
      dont: { show: () => <p>{spark}</p>, reason: 'Without its number, nobody knows what this means.' },
    },
  ],
  Amount: [
    {
      isFull: true,
      do: {
        show: () => <LineChart {...visitors} summary="North has the most visitors." y={BRANCHES.slice(0, 4)} />,
        reason: 'Up to five lines are easy to follow.',
      },
      dont: {
        show: () => <LineChart {...visitors} summary="Which branch has the most?" y={BRANCHES} />,
        reason: 'With eleven lines, nobody can follow one. After eight, the rest turn gray.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <BarChart
            title="Storage used in June"
            summary="One team uses twice as much as another."
            data={storageInJune}
            x="team"
            xName="Team"
            y={{ key: 'used', name: 'Used' }}
            unit="GB"
            size="small"
            direction="sideways"
            order="most-first"
          />
        ),
        reason: 'One month, and one bar for each team.',
      },
      dont: {
        show: () => (
          <BarChart title="Storage used" summary="Which team uses the most?" data={storageByMonth} x="month" xName="Month" y={TEAMS} unit="GB" size="small" />
        ),
        reason: 'Seven groups side by side are too many to follow.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => <AreaChart {...byCountry} title="All orders" summary="We passed 100 orders in May." />,
        reason: 'People see the total grow, and what it is made of.',
      },
      dont: {
        show: () => (
          <AreaChart title="Storage used" summary="Which team is growing?" data={storageByMonth} x="month" xName="Month" y={TEAMS} unit="GB" size="small" />
        ),
        reason: 'Only the lowest layer starts on a straight line. The others are hard to compare.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Histogram title="How long uploads take" summary="Most uploads take 9 to 11 seconds." data={uploads} x="seconds" xName="Seconds" unit="uploads" size="small" />
        ),
        reason: 'Most uploads are in the middle, and long ones are rare.',
      },
      dont: {
        show: () => (
          <Histogram title="How long uploads take" summary="What is a normal upload?" data={uploads} x="seconds" xName="Seconds" bins={1} unit="uploads" size="small" />
        ),
        reason: 'Too few ranges hide what is usual.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Histogram title="Waiting for an answer" summary="Most people wait 6 to 12 minutes." data={WAITS} x="minutes" xName="Minutes" unit="people" size="small" />
        ),
        reason: 'It counts how many people waited about the same time.',
      },
      dont: {
        show: () => (
          <ScatterChart title="Waiting for an answer" summary="How long do most people wait?" data={WAITS} x="hour" xName="Hour" y="minutes" yName="Minutes" size="small" />
        ),
        reason: '400 dots lie on top of each other, and nobody sees where most of them are.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <ScatterChart title="File size and upload time" summary="Larger files take longer." data={uploads} x="size" xName="Size (MB)" y="seconds" yName="Seconds" name="name" size="small" />
        ),
        reason: 'The dots climb to one side, so larger files take longer.',
      },
      dont: {
        show: () => (
          <ScatterChart
            title="File size and upload time"
            summary="Do larger files take longer?"
            data={uploads.slice(0, 4)}
            x="size"
            xName="Size (MB)"
            y="seconds"
            yName="Seconds"
            name="name"
            size="small"
          />
        ),
        reason: 'Four dots are too few to show that two things go together.',
      },
      hasBox: true,
    },
  ],
  'Similar sizes': [
    {
      isFull: true,
      do: {
        show: () => <BarChart {...requests} title="Requests by team" summary="Design gets the most." direction="sideways" order="most-first" />,
        reason: 'The numbers stand at the bars, so a small difference shows too.',
      },
      dont: {
        show: () => <PieChart {...requests} title="Requests by team" summary="Which team gets the most?" shape="pie" />,
        reason: 'The parts are almost the same size, and nobody sees which is the largest.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => <BarChart {...supplies} title="Supplies sold" summary="Notebooks sell best." direction="sideways" order="most-first" />,
        reason: 'The longest bar is the biggest, and it comes first.',
      },
      dont: {
        show: () => <TreemapChart {...supplies} title="Supplies sold" summary="What sells best?" />,
        reason: 'Three boxes of almost the same size don’t show which is biggest.',
      },
    },
  ],
  Order: [
    {
      isFull: true,
      do: {
        show: () => <BarChart {...books} summary="People lend picture books the most." direction="sideways" order="most-first" />,
        reason: 'The largest is on top. Only things with an order of their own, like months, keep it.',
      },
      dont: {
        show: () => <BarChart {...books} summary="What do people lend the most?" direction="sideways" />,
        reason: 'The bars go up and down, so people have to search for the longest.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => <PieChart {...costs} summary="More than half went to rent." data={[...COSTS].sort((a, b) => b.cost - a.cost)} />,
        reason: 'From large to small, people read it like a clock.',
      },
      dont: {
        show: () => <PieChart {...costs} summary="More than half went to rent." data={COSTS} />,
        reason: 'Small parts between large ones make it hard to compare them.',
      },
      hasBox: true,
    },
  ],
  Color: [
    {
      isFull: true,
      do: {
        show: () => (
          <BarChart
            {...sales}
            summary="Books sell more than music."
            y={[
              { key: 'books', name: 'Books' },
              { key: 'music', name: 'Music' },
            ]}
          />
        ),
        reason: 'The colors only tell the two departments apart.',
      },
      dont: {
        show: () => (
          <BarChart
            {...sales}
            summary="Books sell more than music."
            y={[
              { key: 'books', name: 'Books', color: 3 },
              { key: 'music', name: 'Music', color: 7 },
            ]}
          />
        ),
        reason: 'Orange and green look like bad and good, and people think books do badly.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => <BarChart {...answers} colors="scale" />,
        reason: 'The stronger the color, the more often. People see the order at once.',
      },
      dont: {
        show: () => <BarChart {...answers} />,
        reason: 'Three colors that have nothing in common hide that this goes from less to more.',
      },
    },
    {
      isStill: true,
      do: {
        show: showDays([color('below'), color('below', true), color('middle'), color('above', true), color('above')]),
        reason: 'Blue is colder, orange is warmer, and the usual day in the middle stays quiet.',
      },
      dont: {
        show: showDays([1, 2, 3, 4, 5].map((step) => color(`scale-${step}`))),
        reason: 'One color that gets stronger, so nobody sees where cold ends and warm begins.',
      },
    },
  ],
  'Long names': [
    {
      isFull: true,
      do: {
        show: () => <BarChart {...books} summary="Picture books come first." order="most-first" direction="sideways" />,
        reason: 'A sideways chart has room for long names.',
      },
      dont: {
        show: () => <BarChart {...books} summary="Picture books come first." order="most-first" />,
        reason: 'Names under the bars have little room, so they break or get cut off.',
      },
    },
  ],
  'Missing numbers': [
    {
      isFull: true,
      do: { show: showCounter(null), reason: 'The line stops and goes on later. Everyone sees that a number is missing.' },
      dont: { show: showCounter(0), reason: 'It looks as if nobody came. Write zero only if it really was zero.' },
    },
  ],
};

export const content: PairGroups = {
  Summaries: [
    {
      isFull: true,
      do: {
        show: () => <LineChart {...byCountry} title="Orders by country" summary="Orders grew most in Spain." />,
        reason: 'It says what to notice, before people look at a single line.',
      },
      dont: {
        show: () => <LineChart {...byCountry} title="Orders by country" summary="This chart shows our orders." />,
        reason: 'The title says that already.',
      },
    },
  ],
  'Text about a chart': [
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Paragraph>Look at Japan. It grew every month since March.</Paragraph>
            <LineChart {...byCountry} title="Orders from January to June" summary="All three countries grew." />
          </Stack>
        ),
        reason: 'The name is at the line too, so everyone finds it.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Paragraph>Look at the blue line. It grew every month since March.</Paragraph>
            <LineChart {...byCountry} title="Orders from January to June" summary="All three countries grew." />
          </Stack>
        ),
        reason: 'Not everyone sees blue, and nobody hears it.',
      },
    },
  ],
};
