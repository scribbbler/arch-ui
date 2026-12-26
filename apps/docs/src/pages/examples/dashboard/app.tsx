import React from 'react';
import { Dashboard } from '../../../examples/dashboard/Dashboard';
import { ExampleHead } from '../../../components/ExampleSite';

/** Only the example. The page about it shows this in a window. */
export default function DashboardApp(): React.ReactElement {
  return (
    <>
      <ExampleHead id="dashboard" />
      <Dashboard />
    </>
  );
}
