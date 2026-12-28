/* The live examples on the page of Section heading. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { SectionHeading } from '../../../../packages/components/src/SectionHeading';
import { Stack } from '../../../../packages/components/src/Stack';

export function Recent(): React.ReactElement {
  return (
    <SectionHeading
      title="Recent projects"
      description="Opened in the last seven days."
      endEnhancer={
        <Button kind="secondary" size="small">
          See all projects
        </Button>
      }
    />
  );
}

export function Hours(): React.ReactElement {
  return <SectionHeading title="Opening hours" description="We are open from Monday to Friday, 9 to 5." />;
}

export function Members(): React.ReactElement {
  return (
    <SectionHeading
      title="Team members"
      endEnhancer={
        <Button kind="secondary" size="small">
          Invite
        </Button>
      }
    />
  );
}

export function LoadingHeading(): React.ReactElement {
  return <SectionHeading isLoading title="Projects" description="Loading" />;
}

/** A page of a sports club, with two sections that matter equally. */
export function Club({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <Box isContainer>
      <Stack gap="spacing-layout-content-gap">
        <Stack gap="spacing-component-medium">
          <SectionHeading
            title={isNarrow ? 'Next games' : 'Games in May'}
            description="All games are at the park."
            endEnhancer={
              <Button kind="secondary" size="small">
                Add a game
              </Button>
            }
          />
          <List>
            <ListItem endEnhancer={<ListItemLabel>Saturday, 3 PM</ListItemLabel>}>
              <ListItemLabel>Team North</ListItemLabel>
            </ListItem>
            <ListItem endEnhancer={<ListItemLabel>Sunday, 11 AM</ListItemLabel>}>
              <ListItemLabel>Team Harbor</ListItemLabel>
            </ListItem>
          </List>
        </Stack>
        <Stack gap="spacing-component-medium">
          <SectionHeading title={isNarrow ? 'Coaches' : 'Our coaches'} />
          <List>
            <ListItem>
              <ListItemLabel description="Monday and Thursday">Mei Tanaka</ListItemLabel>
            </ListItem>
            <ListItem>
              <ListItemLabel description="Wednesday">Omar Haddad</ListItemLabel>
            </ListItem>
          </List>
        </Stack>
      </Stack>
    </Box>
  );
}
