import React, { useCallback, useEffect, useState } from 'react';
import { AppNavBar } from '../../../../../packages/components/src/AppNavBar';
import { AppProvider } from '../../../../../packages/components/src/AppProvider';
import { Box } from '../../../../../packages/components/src/Box';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import business from '../travel/business.json';
import { SkipNav } from '../../../../../packages/components/src/SkipNav';
import { BusinessMark } from '../travel/CoastPicture';
import { addDays, TODAY } from '../travel/format';
import { getStay } from '../travel/stays';
import { useScreen } from '../travel/useScreen';
import { BookingPage } from './BookingPage';
import { type Filters, NO_FILTERS } from './filters';
import { Home } from './Home';
import { Results } from './Results';
import type { TripSearch } from './SearchBar';
import { StayPage } from './StayPage';
import { Saved, type Trip, Trips } from './Trips';
import '../travel/travel.css';
import './website.css';

export interface WebsiteProps {
  /** A line above the menu, such as a notice. */
  notice?: React.ReactNode;
}

/**
 * The website of a made-up travel business: search, results, a stay, a booking and trips.
 * Everything happens in the browser. Nothing is sent or kept.
 */
export function Website({ notice }: WebsiteProps) {
  const [screen, open] = useScreen();
  const [search, setSearch] = useState<TripSearch>({ stop: '', dates: { start: addDays(TODAY, 15), end: addDays(TODAY, 17) }, guests: 2 });
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [saved, setSaved] = useState<string[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, id] = screen.split('/');
  const stay = getStay(id ?? '');

  /* A real search takes a moment, so this one does too. */
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setIsLoading(false), 700);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const toggleSaved = (stayId: string) => setSaved(saved.includes(stayId) ? saved.filter((item) => item !== stayId) : [...saved, stayId]);
  const startSearch = () => {
    setIsLoading(true);
    if (page !== 'stays') open('stays');
  };
  const finishBooking = useCallback(() => {
    if (!stay) return;
    setTrips((list) => [{ code: `BK-${2041 + list.length * 13}`, stay, search }, ...list]);
    open('booked');
  }, [stay, search, open]);

  const searchBar = { search, onChange: setSearch, onSearch: startSearch, isLoading };
  const showScreen = () => {
    if (page === 'stays' && stay)
      return (
        <StayPage
          key={stay.id}
          stay={stay}
          isSaved={saved.includes(stay.id)}
          onSave={toggleSaved}
          search={search}
          onChange={setSearch}
          onBook={() => open(`book/${stay.id}`)}
        />
      );
    if (page === 'stays') return <Results searchBar={searchBar} filters={filters} onFilters={setFilters} saved={saved} onSave={toggleSaved} />;
    if (page === 'book' && stay) return <BookingPage key={stay.id} stay={stay} search={search} onDone={finishBooking} />;
    if (page === 'saved') return <Saved saved={saved} onSave={toggleSaved} />;
    if (page === 'trips' || page === 'booked') return <Trips trips={trips} isNew={page === 'booked' && trips.length > 0} />;
    return (
      <Home
        searchBar={searchBar}
        saved={saved}
        onSave={toggleSaved}
        onStop={(stop) => {
          setSearch({ ...search, stop });
          setIsLoading(true);
        }}
      />
    );
  };

  return (
    <AppProvider accent="teal">
      <SkipNav targetId="main">Skip to content</SkipNav>
      {notice}
      <AppNavBar
        className="travel-nav"
        logo={<BusinessMark />}
        title={business.name}
        hasPhoneMenu
        items={[
          { label: 'Home', href: '#/', active: page === '' },
          { label: 'Stays', href: '#/stays', active: page === 'stays' || page === 'book' },
          { label: 'Saved', href: '#/saved', active: page === 'saved' },
          { label: 'Trips', href: '#/trips', active: page === 'trips' || page === 'booked' },
        ]}
      />
      <main id="main" tabIndex={-1}>
        {showScreen()}
      </main>
      <footer className="travel-centered">
        <Box padding="spacing-0" paddingY="spacing-layout-section-gap">
          <Paragraph size="small" color="color-text-subtle">
            {business.name} is a made-up business. The places, people, prices and reviews are made up too.
          </Paragraph>
        </Box>
        {page === 'stays' && stay && (
          <Grid>
            {/* Room for the bar with "Choose dates", which stands over the end of the page. */}
            <GridItem hide={{ base: false, xlarge: true }}>
              <Box padding="spacing-0" paddingY="spacing-layout-section-gap" />
            </GridItem>
          </Grid>
        )}
      </footer>
    </AppProvider>
  );
}
