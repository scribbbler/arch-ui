/* The live examples on the page of Color. */
import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../packages/components/src/Theme';
import './color.css';

function Panel({ isDark = false, children }: { isDark?: boolean; children: React.ReactNode }): React.ReactElement {
  return (
    <ThemeProvider theme={isDark ? DarkTheme : LightTheme}>
      <Box padding="spacing-component-large" background="color-background-default" border="color-border-default" radius="radius-component-medium">
        {children}
      </Box>
    </ThemeProvider>
  );
}

function Invoices(): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <Label size="large">Invoices</Label>
      <List>
        <ListItem endEnhancer={<Tag variant="danger">Late</Tag>}>
          <ListItemLabel description="€240, due April 30">North Street Books</ListItemLabel>
        </ListItem>
        <ListItem endEnhancer={<Tag variant="success">Paid</Tag>}>
          <ListItemLabel description="€85, due May 2">Harbor Café</ListItemLabel>
        </ListItem>
      </List>
      <Inline gap="spacing-component-small">
        <Button>New invoice</Button>
        <Button kind="secondary">Export</Button>
      </Inline>
    </Stack>
  );
}

/** The one on top: the same screen in both themes. */
export function BothThemes(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-large">
        <Panel>
          <Invoices />
        </Panel>
        <Panel isDark>
          <Invoices />
        </Panel>
      </Grid>
    </Box>
  );
}

/** One warning and one strong button. */
export function StorageNotice(): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <Alert variant="warning" title="Your storage is almost full" description="You have used 9.2 GB of 10 GB." />
      <Inline gap="spacing-component-medium">
        <Button>Get more storage</Button>
        <Button kind="secondary">See files</Button>
        <Tag>Free plan</Tag>
      </Inline>
    </Stack>
  );
}

export function DarkNotice(): React.ReactElement {
  return (
    <Panel isDark>
      <StorageNotice />
    </Panel>
  );
}

/** A color in the table of roles. The words beside it say what it is. */
export function RoleColor({ token }: { token: string }): React.ReactElement {
  return <Box className="docs-color-role" background={token} border="color-border-control" radius="radius-component-medium" />;
}

/** The invoice message under Code. */
export function InvoiceNote(): React.ReactElement {
  return <p className="docs-color-note">Your invoice is late. Pay before May 12.</p>;
}
