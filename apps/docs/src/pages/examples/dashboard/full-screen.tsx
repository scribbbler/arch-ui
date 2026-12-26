import React from 'react';
import { ExampleScreen } from '../../../components/ExampleSite';

/** The dashboard fills the window it's in, so it gets one below the line that leads back. */
export default function DashboardFullScreen(): React.ReactElement {
  return <ExampleScreen id="dashboard" />;
}
