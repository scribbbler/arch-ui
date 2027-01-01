/* The live example on the page of Error handling. */
import React, { useState } from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';

/** The one on top: orders that didn't load, and come back with the button. */
export function Orders(): React.ReactElement {
  const [isBack, setIsBack] = useState(false);
  if (isBack) {
    return <Alert variant="success" title="The orders are back" actionText="Show the error again" onAction={() => setIsBack(false)} />;
  }
  return (
    <EmptyState
      kind="error"
      title="We couldn’t load your orders"
      description="Our side has a problem. Nothing is lost."
      action={<Button onClick={() => setIsBack(true)}>Try again</Button>}
    />
  );
}
