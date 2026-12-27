/* The live examples on the page of Select. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import {
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  FormSuccessMessage,
} from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Select, type SelectProps } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

const teams = [
  <option key="design">Design</option>,
  <option key="finance">Finance</option>,
  <option key="marketing">Marketing</option>,
  <option key="sales">Sales</option>,
  <option key="support">Support</option>,
];

/** The one on top: a field in a small form. */
export function ProjectForm(): React.ReactElement {
  return (
    <Stack align="start">
      <FormControl>
        <FormLabel>Project name</FormLabel>
        <Input defaultValue="Spring catalog" />
      </FormControl>
      <FormControl>
        <FormLabel>Team</FormLabel>
        <Select placeholder="Choose a team">{teams}</Select>
        <FormHelperText>Everyone on this team can see the project.</FormHelperText>
      </FormControl>
      <Button>Create project</Button>
    </Stack>
  );
}

export function SelectStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        {
          name: 'Enabled, no answer yet',
          sample: (
            <FormControl>
              <FormLabel>Manager</FormLabel>
              <Select placeholder="Choose a person">
                <option>Ada Reed</option>
                <option>Omar Haddad</option>
              </Select>
            </FormControl>
          ),
        },
        {
          name: 'Enabled',
          sample: (
            <FormControl>
              <FormLabel>Team</FormLabel>
              <Select defaultValue="Design">{teams}</Select>
            </FormControl>
          ),
        },
        {
          name: 'Error',
          sample: (
            <FormControl invalid>
              <FormLabel>Department</FormLabel>
              <Select placeholder="Choose a department">{teams}</Select>
              <FormErrorMessage>Choose a department.</FormErrorMessage>
            </FormControl>
          ),
        },
        {
          name: 'Success',
          sample: (
            <FormControl positive>
              <FormLabel>Meeting room</FormLabel>
              <Select defaultValue="Room 2">
                <option>Room 1</option>
                <option>Room 2</option>
              </Select>
              <FormSuccessMessage>This room is free.</FormSuccessMessage>
            </FormControl>
          ),
        },
        {
          name: 'Read-only',
          sample: (
            <FormControl readOnly>
              <FormLabel>Plan</FormLabel>
              <Select>
                <option>Team</option>
              </Select>
              <FormHelperText>Only the owner can change it.</FormHelperText>
            </FormControl>
          ),
        },
        {
          name: 'Disabled',
          sample: (
            <FormControl disabled>
              <FormLabel>Paper size</FormLabel>
              <Select>
                <option>A4</option>
              </Select>
              <FormHelperText>Connect a printer first.</FormHelperText>
            </FormControl>
          ),
        },
      ]}
    />
  );
}

export function SelectLoading(): React.ReactElement {
  const field = (label: string, props: SelectProps, choice: string) => (
    <FormControl>
      <FormLabel>{label}</FormLabel>
      <Select defaultValue={choice} {...props}>
        <option>{choice}</option>
      </Select>
    </FormControl>
  );
  return (
    <NamedSamples
      columns={3}
      items={[
        { name: 'Loading', sample: field('Printer', { loading: true }, 'Office') },
        { name: 'Done', sample: field('Calendar', { complete: true }, 'Work') },
        { name: 'Failed', sample: field('Folder', { incomplete: true }, 'Reports') },
      ]}
    />
  );
}

export function CityGroups(): React.ReactElement {
  return (
    <FormControl>
      <FormLabel>City</FormLabel>
      <Select defaultValue="berlin">
        <optgroup label="Europe">
          <option value="berlin">Berlin</option>
          <option value="lisbon">Lisbon</option>
        </optgroup>
        <optgroup label="Asia">
          <option value="osaka">Osaka</option>
          <option value="singapore">Singapore</option>
        </optgroup>
      </Select>
    </FormControl>
  );
}

export function LongChoice(): React.ReactElement {
  return (
    <FormControl>
      <FormLabel>Report</FormLabel>
      <Select>
        <option>Sales per region and product, with last year beside it</option>
        <option>Open invoices</option>
      </Select>
    </FormControl>
  );
}

/** Three fields that belong together. The parent decides if they are below or beside each other. */
const reportFields = (
  <>
    <FormControl>
      <FormLabel>Team</FormLabel>
      <Select defaultValue="Sales">{teams}</Select>
    </FormControl>
    <FormControl>
      <FormLabel>Month</FormLabel>
      <Select defaultValue="March">
        <option>January</option>
        <option>February</option>
        <option>March</option>
      </Select>
    </FormControl>
    <FormControl>
      <FormLabel>Currency</FormLabel>
      <Select defaultValue="Euro">
        <option>Dollar</option>
        <option>Euro</option>
        <option>Pound</option>
      </Select>
    </FormControl>
  </>
);

/** A report on a phone: the fields are below each other, and the button fills the width. */
export function NarrowReport(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack>
        {reportFields}
        <Button fullWidth>Show report</Button>
      </Stack>
    </Box>
  );
}

/** The same report on a wide screen: the fields are in one row, and the button is as wide as its words. */
export function WideReport(): React.ReactElement {
  return (
    <Box isContainer>
      <Stack>
        <Grid columns={{ base: 1, medium: 3 }} gap="spacing-component-large">
          {reportFields}
        </Grid>
        <Inline>
          <Button>Show report</Button>
        </Inline>
      </Stack>
    </Box>
  );
}
