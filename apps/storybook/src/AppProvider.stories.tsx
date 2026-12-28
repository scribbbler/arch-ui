import type { Meta, StoryObj } from '@storybook/react';
import { AppProvider, Box, Button, DarkTheme, Heading, Inline, ProgressBar, Stack, Tag, createTheme } from '@superuikit/components';

const meta = {
  title: 'Utilities/AppProvider',
  component: AppProvider,
} satisfies Meta<typeof AppProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

const warmTheme = createTheme({
  name: 'Warm',
  colorScheme: 'light',
  primitives: { primaryColor: '#8a3b12', baseRadius: '12px' },
});

const app = (
  <Box padding="spacing-layout-content-gap" background="color-background-default">
    <Stack gap="spacing-component-large">
      <Heading level={2} size="small">Product demo</Heading>
      <ProgressBar label="Places taken" value={70} />
      <Inline gap="spacing-component-medium">
        <Button>Book a place</Button>
        <Button kind="secondary">Ask a question</Button>
        <Tag>New</Tag>
      </Inline>
    </Stack>
  </Box>
);

/* `applyToRoot` is off here, so a story doesn't change the page around it. */
export const Default: Story = { args: { applyToRoot: false, children: app } };
export const OwnTheme: Story = { args: { applyToRoot: false, theme: warmTheme, children: app } };
export const DarkBlueCompact: Story = {
  args: { applyToRoot: false, theme: DarkTheme, accent: 'blue', density: 'compact', children: app },
};
