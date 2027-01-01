import React from 'react';
import { ExampleScreen } from '../../../components/ExampleSite';

/** The app in a plain frame as wide as a phone. On a phone it takes the whole screen. */
export default function MobileAppFullScreen(): React.ReactElement {
  return <ExampleScreen id="mobile-app" isPhone />;
}
