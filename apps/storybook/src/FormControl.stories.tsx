import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  FormControl,
  FormLabel,
  FormHelperText,
  FormErrorMessage,
  FormSuccessMessage,
  FormCounter,
  FieldGroup,
  Input,
  Select,
  Textarea,
} from '@superuikit/components';

const meta = {
  title: 'Input and Selection/FormControl',
  component: FormControl,
  argTypes: {
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
} satisfies Meta<typeof FormControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    id: 'email',
    children: (
      <>
        <FormLabel>Email address</FormLabel>
        <Input type="email" placeholder="you@example.com" />
      </>
    ),
  },
};

export const WithHelperText: Story = {
  args: {
    id: 'email-helper',
    children: (
      <>
        <FormLabel>Email address</FormLabel>
        <Input type="email" placeholder="you@example.com" />
        <FormHelperText>We will never share your email.</FormHelperText>
      </>
    ),
  },
};

export const WithError: Story = {
  args: {
    id: 'email-error',
    invalid: true,
    children: (
      <>
        <FormLabel>Email address</FormLabel>
        <Input type="email" placeholder="you@example.com" />
        <FormErrorMessage>A valid email is required.</FormErrorMessage>
      </>
    ),
  },
};

export const Required: Story = {
  args: {
    id: 'name-required',
    required: true,
    children: (
      <>
        <FormLabel>Full name</FormLabel>
        <Input placeholder="Jane Smith" />
        <FormHelperText>Required field.</FormHelperText>
      </>
    ),
  },
};

export const Disabled: Story = {
  args: {
    id: 'name-disabled',
    disabled: true,
    children: (
      <>
        <FormLabel>Username</FormLabel>
        <Input placeholder="disabled" disabled />
      </>
    ),
  },
};

export const Optional: Story = {
  args: { optional: true, children: (<><FormLabel>Nickname</FormLabel><Input /></>) },
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    children: (<><FormLabel>Member number</FormLabel><Input defaultValue="KS-2041" /></>),
  },
};

export const Success: Story = {
  args: {
    positive: true,
    children: (
      <>
        <FormLabel>Team name</FormLabel>
        <Input defaultValue="Design" />
        <FormSuccessMessage>That name is free.</FormSuccessMessage>
      </>
    ),
  },
};

function AboutYou() {
  const [text, setText] = React.useState('I design websites.');
  return (
    <FormControl invalid={text.length > 60}>
      <FormLabel endContent={<FormCounter count={text.length} max={60} />}>About you</FormLabel>
      <Textarea value={text} onChange={(event) => setText(event.target.value)} />
      <FormErrorMessage>Make it a little shorter.</FormErrorMessage>
    </FormControl>
  );
}

export const Counter: Story = { args: { children: null }, render: () => <AboutYou /> };

export const JoinedFields: Story = {
  args: {
    children: (
      <>
        <FormLabel>Weight</FormLabel>
        <FieldGroup>
          <Input inputMode="decimal" defaultValue="12.5" />
          <Select aria-label="Unit">
            <option>kg</option>
            <option>pounds</option>
          </Select>
        </FieldGroup>
      </>
    ),
  },
};

export const InAForm: Story = {
  args: { children: null },
  render: () => (
    <form style={{ maxInlineSize: '24rem' }} onSubmit={(event) => event.preventDefault()}>
      <FormControl><FormLabel>Name</FormLabel><Input defaultValue="Ada Reed" /></FormControl>
      <FormControl><FormLabel>Email</FormLabel><Input type="email" defaultValue="ada@example.com" /></FormControl>
      <Button fullWidth type="submit">Sign up</Button>
    </form>
  ),
};
