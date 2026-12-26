import React, { useState } from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { TuneIcon } from '@superuikit/icons/TuneIcon';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { EmptyState } from '../../../../../packages/components/src/EmptyState';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Select } from '../../../../../packages/components/src/Select';
import { Sheet } from '../../../../../packages/components/src/Sheet';
import { Skeleton, SkeletonGroup } from '../../../../../packages/components/src/Skeleton';
import { Stack } from '../../../../../packages/components/src/Stack';
import { TagGroup, type TagItem } from '../../../../../packages/components/src/TagGroup';
import { facilities } from '../travel/facilities';
import { formatCount, formatDay, formatMinutes, formatPrice } from '../travel/format';
import { getStop, type Stay, stops } from '../travel/stays';
import { FilterPanel } from './FilterPanel';
import { findStays, type Filters, LONGEST_WALK, NO_FILTERS, type Order, PRICES } from './filters';
import { SearchBar, type SearchBarProps } from './SearchBar';
import { StayCard } from './StayCard';
import { StayMap } from './StayMap';

export interface ResultsProps {
  searchBar: SearchBarProps;
  filters: Filters;
  onFilters: (filters: Filters) => void;
  saved: string[];
  onSave: (id: string) => void;
}

/** Each filter that is on, with what is left when people remove it. */
function listFilters(filters: Filters): { tag: TagItem; without: Filters }[] {
  const { walk, price, kinds, facilities: wanted } = filters;
  return [
    ...(walk < LONGEST_WALK ? [{ tag: { id: 'walk', label: `Up to ${walk} min walk` }, without: { ...filters, walk: LONGEST_WALK } }] : []),
    ...(price[0] > PRICES[0] || price[1] < PRICES[1]
      ? [{ tag: { id: 'price', label: `${formatPrice(price[0])} to ${formatPrice(price[1])}` }, without: { ...filters, price: PRICES } }]
      : []),
    ...kinds.map((kind) => ({ tag: { id: kind, label: kind }, without: { ...filters, kinds: kinds.filter((item) => item !== kind) } })),
    ...wanted.map((id) => ({
      tag: { id, label: facilities[id].name },
      without: { ...filters, facilities: wanted.filter((item) => item !== id) },
    })),
  ];
}

const placeholder = (
  <Grid columns={{ base: 1, small: 2, xxlarge: 3 }} gap="spacing-component-xl">
    {[1, 2, 3, 4, 5, 6].map((key) => (
      <Card key={key}>
        <AspectRatioBox aspectRatio={3 / 2}>
          <Skeleton variant="rectangular" fillSpace />
        </AspectRatioBox>
        <CardBody>
          <Skeleton rows={3} />
        </CardBody>
      </Card>
    ))}
  </Grid>
);

export function Results({ searchBar, filters, onFilters, saved, onSave }: ResultsProps) {
  const [order, setOrder] = useState<Order>('line');
  const [view, setView] = useState('list');
  const [sheet, setSheet] = useState<'search' | 'filters' | ''>('');
  const { search, isLoading = false } = searchBar;
  const found = findStays(search, filters, order);
  const active = listFilters(filters);
  const { start, end } = search.dates;
  const card = (stay: Stay, level: 2 | 3) => <StayCard key={stay.id} stay={stay} isSaved={saved.includes(stay.id)} onSave={onSave} level={level} />;

  return (
    <div className="travel-centered">
      <Box padding="spacing-0" paddingY="spacing-layout-content-gap">
        <Stack gap="spacing-layout-content-gap">
          <Grid>
            <GridItem hide={{ base: true, large: false }}>
              <SearchBar {...searchBar} />
            </GridItem>
            <GridItem hide={{ base: false, large: true }}>
              <Button kind="secondary" fullWidth startEnhancer={<SearchIcon />} aria-label="Change the search" onClick={() => setSheet('search')}>
                {[
                  search.stop ? getStop(search.stop).name : 'Any stop',
                  start && end ? `${start.getDate()} to ${formatDay(end)}` : 'any dates',
                  formatCount(search.guests, 'guest'),
                ].join(', ')}
              </Button>
            </GridItem>
          </Grid>
          <Inline justify="space-between" align="end" gap="spacing-component-lg">
            <Stack gap="spacing-component-xs">
              <Heading size="medium">{search.stop ? `Stays in ${getStop(search.stop).name}` : 'Stays on the Estuary Line'}</Heading>
              <div role="status">
                <Paragraph color="color-text-subtle">
                  {isLoading ? 'Searching' : `${formatCount(found.length, 'stay')}${start && end ? ` free ${formatDay(start)} to ${formatDay(end)}` : ''}`}
                </Paragraph>
              </div>
            </Stack>
            <Inline gap="spacing-component-sm">
              <Box>
                <Select aria-label="Order" size="sm" value={order} onChange={(event) => setOrder(event.target.value as Order)}>
                  <option value="line">By stop</option>
                  <option value="walk">By walk</option>
                  <option value="price">By price</option>
                  <option value="rating">By rating</option>
                </Select>
              </Box>
              <SegmentedControl
                aria-label="View"
                size="compact"
                activeId={view}
                onChange={setView}
                options={[
                  { id: 'list', label: 'List' },
                  { id: 'map', label: 'Map' },
                ]}
              />
              <Grid>
                <GridItem hide={{ base: false, xlarge: true }}>
                  <Button kind="secondary" size="compact" startEnhancer={<TuneIcon />} onClick={() => setSheet('filters')}>
                    {active.length ? `Filters (${active.length})` : 'Filters'}
                  </Button>
                </GridItem>
              </Grid>
            </Inline>
          </Inline>

          {active.length > 0 && (
            <TagGroup
              aria-label="Filters that are on"
              tags={active.map(({ tag }) => tag)}
              onRemove={(id: string) => onFilters(active.find(({ tag }) => tag.id === id)?.without ?? filters)}
            />
          )}

          <Grid columns={{ base: 1, xlarge: 4 }} gap="spacing-layout-content-gap" align="start">
            <GridItem hide={{ base: true, xlarge: false }}>
              <section aria-label="Filters">
                <FilterPanel filters={filters} onChange={onFilters} />
              </section>
            </GridItem>
            <GridItem span={{ base: 1, xlarge: 3 }}>
              <SkeletonGroup isLoading={isLoading} placeholder={placeholder}>
                {!found.length ? (
                  <EmptyState
                    kind="notFound"
                    title="No stays found"
                    description={active.length ? 'Fewer filters or other dates give you more.' : 'Everything is taken then. Try other dates, or another stop.'}
                    action={
                      active.length ? (
                        <Button onClick={() => onFilters(NO_FILTERS)}>Clear filters</Button>
                      ) : (
                        <Button onClick={() => searchBar.onChange({ stop: '', guests: 1, dates: { start: null, end: null } })}>Show all stays</Button>
                      )
                    }
                  />
                ) : view === 'map' ? (
                  <StayMap key={search.stop} found={found} saved={saved} onSave={onSave} />
                ) : order === 'line' ? (
                  <Grid columns={{ base: 1, small: 2, xxlarge: 3 }} colGap="spacing-component-xl" rowGap="spacing-layout-content-gap" align="start">
                    {stops
                      .map((stop) => ({ stop, list: found.filter((stay) => stay.stop === stop.id) }))
                      .filter(({ list }) => list.length)
                      .map(({ stop, list }) => {
                        /* A stop is as wide as its stays, so that short ones share a row. */
                        const wide = Math.min(list.length, 3);
                        const narrow = Math.min(list.length, 2);
                        return (
                          <GridItem key={stop.id} span={{ base: 1, small: narrow, xxlarge: wide }}>
                            <Stack as="section" aria-labelledby={`stop-${stop.id}`} gap="spacing-component-lg">
                              <SectionHeading
                                titleId={`stop-${stop.id}`}
                                title={stop.name}
                                size="small"
                                description={`${formatMinutes(stop.minutes)} by train`}
                              />
                              <Grid columns={{ base: 1, small: narrow, xxlarge: wide }} gap="spacing-component-xl">
                                {list.map((stay) => card(stay, 3))}
                              </Grid>
                            </Stack>
                          </GridItem>
                        );
                      })}
                  </Grid>
                ) : (
                  <Grid columns={{ base: 1, small: 2, xxlarge: 3 }} gap="spacing-component-xl">
                    {found.map((stay) => card(stay, 2))}
                  </Grid>
                )}
              </SkeletonGroup>
            </GridItem>
          </Grid>
        </Stack>

        <Sheet
          isOpen={sheet === 'filters'}
          onClose={() => setSheet('')}
          title="Filters"
          heights={['large']}
          footer={
            <Button fullWidth onClick={() => setSheet('')}>
              Show {formatCount(found.length, 'stay')}
            </Button>
          }
        >
          <FilterPanel filters={filters} onChange={onFilters} />
        </Sheet>
        <Sheet isOpen={sheet === 'search'} onClose={() => setSheet('')} title="Search">
          <SearchBar
            {...searchBar}
            isPlain
            onSearch={() => {
              setSheet('');
              searchBar.onSearch();
            }}
          />
        </Sheet>
      </Box>
    </div>
  );
}
