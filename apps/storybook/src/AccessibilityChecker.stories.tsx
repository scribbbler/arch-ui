import type { Meta, StoryObj } from '@storybook/react';
import { AccessibilityChecker } from '@superuikit/components';

/** Only works in development, so it is empty in a published Storybook. */
const meta = {
  title: 'Accessibility/AccessibilityChecker',
  component: AccessibilityChecker,
  args: { defaultIsOpen: true },
} satisfies Meta<typeof AccessibilityChecker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithProblems: Story = {
  render: (args) => (
    <>
      <main>
        <h1>Classes</h1>
        <p style={{ color: '#bbbbbb' }}>Words that are hard to read</p>
        <button type="button" />
        <input />
      </main>
      <AccessibilityChecker {...args} />
    </>
  ),
};

export const NothingFound: Story = {
  render: (args) => (
    <>
      <main><h1>Classes</h1></main>
      <AccessibilityChecker {...args} />
    </>
  ),
};
