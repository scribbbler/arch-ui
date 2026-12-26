import React from 'react';
import { Website } from '../../../examples/website/Website';
import { DemoBar, ExampleHead } from '../../../components/ExampleSite';

/** The example on the whole screen, with a line that leads back. */
export default function WebsiteFullScreen(): React.ReactElement {
  return (
    <>
      <Website notice={<DemoBar id="website" />} />
      <ExampleHead id="website" isApp />
    </>
  );
}
