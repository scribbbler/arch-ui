import React from 'react';
import { Website } from '../../../examples/website/Website';
import { ExampleHead } from '../../../components/ExampleSite';

/** Only the example. The page about it shows this in a window. */
export default function WebsiteApp(): React.ReactElement {
  return (
    <>
      <Website />
      <ExampleHead id="website" isApp />
    </>
  );
}
