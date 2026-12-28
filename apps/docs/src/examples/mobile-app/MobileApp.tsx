import React, { useState } from 'react';
import { ChatIcon } from '@superuikit/icons/ChatIcon';
import { LuggageIcon } from '@superuikit/icons/LuggageIcon';
import { MapIcon } from '@superuikit/icons/MapIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { AppProvider } from '../../../../../packages/components/src/AppProvider';
import { BottomNavigation } from '../../../../../packages/components/src/BottomNavigation';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { EmptyState } from '../../../../../packages/components/src/EmptyState';
import { MobileHeader } from '../../../../../packages/components/src/MobileHeader';
import { SnackbarProvider } from '../../../../../packages/components/src/Snackbar';
import { SystemBanner } from '../../../../../packages/components/src/SystemBanner';
import business from '../travel/business.json';
import { Thread } from '../travel/Thread';
import { useScreen } from '../travel/useScreen';
import { useThread } from '../travel/useThread';
import { CheckIn } from './CheckIn';
import { Profile } from './Profile';
import { answers, firstMessages, trip } from './trip';
import { TripDetails } from './TripDetails';
import { TripHome } from './TripHome';
import { VillageScreen } from './VillageScreen';
import './mobile-app.css';

const titles: Record<string, string> = { map: 'Map', messages: 'Messages', profile: 'Profile', details: 'Trip details', 'check-in': 'Check in' };

/**
 * The app of a guest with a booking: the trip, checking in, a map, messages and a profile.
 * It is a web app. Everything happens in the browser, and nothing is sent or kept.
 */
export function MobileApp() {
  const [screen, open] = useScreen();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isCanceled, setIsCanceled] = useState(false);
  const [isSignedOut, setIsSignedOut] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [name, setName] = useState(trip.guest);
  const [seen, setSeen] = useState(firstMessages.length - 1);
  const { stay } = trip;
  const thread = useThread(firstMessages, stay.host, answers, isOffline);
  const { messages } = thread;

  if (screen === 'messages' && seen < messages.length) setSeen(messages.length);
  const unread = messages.slice(seen).filter(({ from }) => from).length;
  const isInner = screen === 'details' || screen === 'check-in';

  if (isSignedOut)
    return (
      <AppProvider accent="teal">
        <main className="travel-app travel-app--centered">
          <EmptyState
            level={1}
            title={`Welcome to ${business.name}`}
            description="You’re signed out. This is a demo, so you get back in without a password."
            action={
              <Button
                onClick={() => {
                  setIsSignedOut(false);
                  open('');
                }}
              >
                Sign in as Noor
              </Button>
            }
          />
        </main>
      </AppProvider>
    );

  const showScreen = () => {
    if (screen === 'map') return <VillageScreen isCheckedIn={isCheckedIn} />;
    if (screen === 'messages') return <Thread name={stay.host} messages={messages} isTyping={thread.isTyping} onSend={thread.send} onRetry={thread.retry} />;
    return (
      <Box paddingX="spacing-component-large" paddingY="spacing-component-medium">
        {screen === 'profile' ? (
          <Profile name={name} onRename={setName} isOffline={isOffline} onOffline={setIsOffline} onSignOut={() => setIsSignedOut(true)} />
        ) : isCanceled ? (
          <EmptyState
            level={2}
            title="No trip coming up"
            description="Your booking is canceled, and the refund is on its way."
            action={<Button onClick={() => setIsCanceled(false)}>Bring the demo trip back</Button>}
          />
        ) : screen === 'details' ? (
          <TripDetails
            isCheckedIn={isCheckedIn}
            onCancel={() => {
              setIsCanceled(true);
              open('');
            }}
          />
        ) : screen === 'check-in' ? (
          <CheckIn isCheckedIn={isCheckedIn} onCheckIn={() => setIsCheckedIn(true)} />
        ) : (
          <TripHome isCheckedIn={isCheckedIn} unread={unread} lastMessage={messages[messages.length - 1].text} />
        )}
      </Box>
    );
  };

  return (
    <AppProvider accent="teal">
      <SnackbarProvider>
        <div className="travel-app">
          {isOffline && (
            <SystemBanner variant="warning" icon actionLabel="Connect" onAction={() => setIsOffline(false)}>
              You’re offline. Your trip and the door code still work.
            </SystemBanner>
          )}
          <MobileHeader
            title={titles[screen] ?? 'Your trip'}
            titleSize={isInner || screen === 'map' || screen === 'messages' ? 'small' : 'large'}
            onBack={isInner ? () => open('') : undefined}
          />
          <main className="travel-app__main">{showScreen()}</main>
          <div className="travel-app__tabs">
            <BottomNavigation
              activeKey={titles[screen] && !isInner ? screen : 'trip'}
              items={[
                { key: 'trip', label: 'Trip', href: '#/', icon: <LuggageIcon />, activeIcon: <LuggageIcon filled /> },
                { key: 'map', label: 'Map', href: '#/map', icon: <MapIcon />, activeIcon: <MapIcon filled /> },
                { key: 'messages', label: 'Messages', href: '#/messages', icon: <ChatIcon />, activeIcon: <ChatIcon filled />, badge: unread || undefined },
                { key: 'profile', label: 'Profile', href: '#/profile', icon: <PersonIcon />, activeIcon: <PersonIcon filled /> },
              ]}
            />
          </div>
        </div>
      </SnackbarProvider>
    </AppProvider>
  );
}
