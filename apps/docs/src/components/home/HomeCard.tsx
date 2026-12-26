import React from 'react';
import { Card, CardBody, type CardProps } from '../../../../../packages/components/src/Card';

/** A card with even space around its content, as tall as its row. */
export default function HomeCard({ children, ...rest }: CardProps): React.ReactElement {
  return (
    <Card padding="spacing-component-xl" className="docs-home__card" {...rest}>
      <CardBody>{children}</CardBody>
    </Card>
  );
}
