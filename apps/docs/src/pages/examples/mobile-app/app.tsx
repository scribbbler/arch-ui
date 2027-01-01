import React from 'react';
import { MobileApp } from '../../../examples/mobile-app/MobileApp';
import { ExampleHead } from '../../../components/ExampleSite';

/** Only the example. The page about it shows this in a window. */
export default function MobileAppOnly(): React.ReactElement {
  return (
    <>
      <MobileApp />
      <ExampleHead id="mobile-app" isApp />
    </>
  );
}
