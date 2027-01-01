/* The live examples on the page of Elevation. */
import React from 'react';
import { Card, CardBody } from '../../../../packages/components/src/Card';
import { ThemeProvider, DarkTheme } from '../../../../packages/components/src/Theme';
import { ElevationLevels } from '../components/Figures/ElevationFigures';
import { Example } from '../components/Figures/Figure';

/** A card: a thin line, and no shadow. */
export function MeetingCard(): React.ReactElement {
  return (
    <Example>
      <Card>
        <CardBody>Team meeting, Thursday, 10 AM</CardBody>
      </Card>
    </Example>
  );
}

/** What floats, in the dark theme. */
export function DarkLevels(): React.ReactElement {
  return (
    <ThemeProvider theme={DarkTheme}>
      <ElevationLevels names={['Large', 'Overlay', 'Sheet']} />
    </ThemeProvider>
  );
}
