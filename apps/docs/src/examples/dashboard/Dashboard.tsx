import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { ChatIcon } from '@superuikit/icons/ChatIcon';
import { CottageIcon } from '@superuikit/icons/CottageIcon';
import { DashboardIcon } from '@superuikit/icons/DashboardIcon';
import { EventAvailableIcon } from '@superuikit/icons/EventAvailableIcon';
import { AppNavBar } from '../../../../../packages/components/src/AppNavBar';
import { AppProvider } from '../../../../../packages/components/src/AppProvider';
import { AppShell } from '../../../../../packages/components/src/AppShell';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Box } from '../../../../../packages/components/src/Box';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SideNavigation } from '../../../../../packages/components/src/SideNavigation';
import { SkipNav } from '../../../../../packages/components/src/SkipNav';
import { SnackbarProvider, useSnackbar } from '../../../../../packages/components/src/Snackbar';
import { Stack } from '../../../../../packages/components/src/Stack';
import business from '../travel/business.json';
import { BusinessMark } from '../travel/CoastPicture';
import { formatCount, formatLongDay, TODAY } from '../travel/format';
import { useScreen } from '../travel/useScreen';
import { BookingCalendar } from './BookingCalendar';
import { BookingDrawer } from './BookingDrawer';
import { Bookings } from './Bookings';
import { allBookings, type Booking, HOST, hostStays } from './data';
import { Messages } from './Messages';
import { Overview } from './Overview';
import { StaySettings } from './StaySettings';
import { type Conversation, useInbox } from './useInbox';
import './dashboard.css';

const pages = [
  { id: '', title: 'Overview', icon: <DashboardIcon />, activeIcon: <DashboardIcon filled /> },
  { id: 'bookings', title: 'Bookings', icon: <EventAvailableIcon />, activeIcon: <EventAvailableIcon filled /> },
  { id: 'calendar', title: 'Calendar', icon: <CalendarMonthIcon />, activeIcon: <CalendarMonthIcon filled /> },
  { id: 'messages', title: 'Messages', icon: <ChatIcon />, activeIcon: <ChatIcon filled /> },
  { id: 'stays', title: 'Stays', icon: <CottageIcon />, activeIcon: <CottageIcon filled /> },
];

function Pages() {
  const [screen] = useScreen();
  const [pageId, detail] = screen.split('/');
  const [arrived, setArrived] = useState<string[]>([]);
  const [bookings, setBookings] = useState(allBookings);
  const [stays, setStays] = useState(hostStays);
  const [openId, setOpenId] = useState('');
  const [read, setRead] = useState<string[]>([]);
  const inbox = useInbox();
  const { snackbar } = useSnackbar();
  const page = pages.find(({ id }) => id === pageId) ?? pages[0];

  if (page.id === 'messages' && detail && !read.includes(detail)) setRead([...read, detail]);
  /* Messages after your own last one are new, until you open them. */
  const getUnread = ({ id, messages }: Conversation) =>
    read.includes(id) || id === 'jonah' ? 0 : messages.reduce((count, { from }) => (from ? count + 1 : 0), 0);

  const toggleArrived = ({ id }: Booking) => setArrived((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));

  const answer = (changed: Booking[], status: 'Confirmed' | 'Canceled') => {
    const ids = changed.map(({ id }) => id);
    const before = bookings;
    setBookings(bookings.map((booking) => (ids.includes(booking.id) ? { ...booking, status } : booking)));
    const who = changed.length === 1 ? changed[0].guest : formatCount(changed.length, 'request');
    const verb = status === 'Confirmed' ? 'accepted' : changed[0].status === 'New' ? 'declined' : 'canceled';
    snackbar({ message: `${who} ${verb}`, variant: status === 'Confirmed' ? 'success' : 'default', actionLabel: 'Undo', onAction: () => setBookings(before) });
  };

  const items = pages.map(({ id, title, icon, activeIcon }) => ({ id: id || 'overview', title, icon, activeIcon, href: `#/${id}`, isActive: page.id === id }));
  const showBooking = ({ id }: Booking) => setOpenId(id);

  return (
    <>
      <SkipNav targetId="main">Skip to content</SkipNav>
      <div className="travel-phone-bar">
        <AppNavBar
          logo={<BusinessMark />}
          title={business.name}
          hasPhoneMenu
          items={items.map(({ title, icon, activeIcon, href, isActive }) => ({ label: title, icon, activeIcon, href, active: isActive }))}
        />
      </div>
      <AppShell
        sidebar={
          <SideNavigation
            activeItemId={page.id || 'overview'}
            items={items.map(({ id, title, icon, activeIcon, href }) => ({ itemId: id, title, icon, activeIcon, href }))}
            header={
              <Inline gap="spacing-component-small">
                <BusinessMark />
                {business.name}
              </Inline>
            }
            footer={
              <Inline gap="spacing-component-small">
                <Avatar name={HOST} size="small" />
                <strong>{HOST}</strong>
              </Inline>
            }
          />
        }
      >
        <Box
          as="main"
          id="main"
          tabIndex={-1}
          padding={{ base: 'spacing-component-large', xlarge: 'spacing-component-xlarge' }}
          background="color-surface-sunken"
          minHeight="size-overlay-height-full"
        >
          <Stack gap="spacing-component-xlarge">
            <Stack gap="spacing-component-xsmall">
              <Heading size="medium">{page.title}</Heading>
              <Paragraph size="small" color="color-text-subtle">
                {formatLongDay(TODAY)}
              </Paragraph>
            </Stack>
            {page.id === 'bookings' ? (
              <Bookings bookings={bookings} onOpen={showBooking} onAnswerMany={answer} />
            ) : page.id === 'calendar' ? (
              <BookingCalendar bookings={bookings} onOpen={showBooking} />
            ) : page.id === 'messages' ? (
              <Messages inbox={inbox} openId={detail} getUnread={getUnread} />
            ) : page.id === 'stays' ? (
              <StaySettings
                stays={stays}
                onSave={(stay) => {
                  setStays(stays.map((item) => (item.id === stay.id ? stay : item)));
                  snackbar({ message: `${stay.name} saved`, variant: 'success' });
                }}
              />
            ) : (
              <Overview bookings={bookings} arrived={arrived} onArrive={toggleArrived} onAnswer={(booking, status) => answer([booking], status)} />
            )}
          </Stack>
        </Box>
      </AppShell>
      <BookingDrawer
        booking={bookings.find(({ id }) => id === openId)}
        onClose={() => setOpenId('')}
        onAnswer={(booking, status) => answer([booking], status)}
      />
    </>
  );
}

/**
 * The dashboard of a host with four stays: bookings, a calendar, messages and settings.
 * Everything happens in the browser. Nothing is sent or kept.
 */
export function Dashboard() {
  return (
    <AppProvider accent="teal" density="compact">
      <SnackbarProvider>
        <Pages />
      </SnackbarProvider>
    </AppProvider>
  );
}
