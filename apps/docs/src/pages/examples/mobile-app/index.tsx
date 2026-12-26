import React from 'react';
import ExamplePage from '../../../components/ExamplePage';

export default function MobileAppExample(): React.ReactElement {
  return (
    <ExamplePage id="mobile-app">
      Try it: check in, write to the host, or go offline under Profile. This is a web app that runs in a browser. It is not a native iPhone or Android app.
      Everything in it is made up.
    </ExamplePage>
  );
}
