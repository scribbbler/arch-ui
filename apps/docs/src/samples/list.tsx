/* The live examples on the page of List. */
import React from 'react';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import {
  DescriptionDetail,
  DescriptionList,
  DescriptionTerm,
  List,
  ListHeading,
  ListItem,
  ListItemLabel,
} from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';

const MEETINGS = [
  { name: 'Project review', time: 'Tuesday, 2 PM' },
  { name: 'Customer call', time: 'Thursday, 9:30 AM' },
  { name: 'Team meeting', time: 'Friday, 10 AM' },
];

export const Meetings = () => (
  <List>
    <ListHeading heading="This week" subHeading="Three meetings" />
    {MEETINGS.map(({ name, time }) => (
      <ListItem key={name} artwork={<ScheduleIcon />}>
        <ListItemLabel description={time}>{name}</ListItemLabel>
      </ListItem>
    ))}
  </List>
);

export const LoadingList = () => <List isLoading>{null}</List>;

export const Order = () => (
  <Stack gap="spacing-component-large">
    <List>
      <ListHeading heading="Your order" />
      <ListItem endEnhancer="€48.00">Desk lamp</ListItem>
      <ListItem endEnhancer="€12.00">Two bulbs</ListItem>
    </List>
    <DescriptionList>
      <DescriptionTerm>Delivery</DescriptionTerm>
      <DescriptionDetail>Thursday</DescriptionDetail>
      <DescriptionTerm>Total</DescriptionTerm>
      <DescriptionDetail>€60.00</DescriptionDetail>
    </DescriptionList>
  </Stack>
);

export const Recipe = () => (
  <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
    <Stack gap="spacing-component-small">
      <Label>You need</Label>
      <List variant="bullet">
        <li>Four tomatoes</li>
        <li>One onion</li>
        <li>Some olive oil</li>
      </List>
    </Stack>
    <Stack gap="spacing-component-small">
      <Label>What to do</Label>
      <List variant="number">
        <li>Cut the tomatoes and the onion</li>
        <li>Fry the onion for five minutes</li>
        <li>Add the tomatoes, and wait 20 minutes</li>
      </List>
    </Stack>
  </Grid>
);
