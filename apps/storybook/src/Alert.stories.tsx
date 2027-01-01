import type { Meta, StoryObj } from '@storybook/react';
import { Alert } from '@superuikit/components';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { BadgePlaceholder } from './Placeholder';

const meta = {
  title: 'Messaging/Alert',
  component: Alert,
  args: {
    description: 'This is an alert message.',
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {
  args: { variant: 'info', title: 'Information', description: 'This is an informational alert.' },
};

export const Success: Story = {
  args: { variant: 'success', title: 'Success', description: 'Your changes have been saved.' },
};

export const Warning: Story = {
  args: { variant: 'warning', title: 'Warning', description: 'This action cannot be undone.' },
};

export const Danger: Story = {
  args: { variant: 'danger', title: 'Error', description: 'Something went wrong. Please try again.' },
};

export const WithoutTitle: Story = {
  args: { variant: 'info', description: 'A description-only alert without a title.' },
};

export const WithOnClose: Story = {
  args: {
    variant: 'success',
    title: 'Saved',
    description: 'Your profile has been updated.',
    onClose: () => {},
  },
};

export const CustomIcon: Story = {
  args: {
    variant: 'info',
    title: 'Custom icon',
    description: 'This alert uses a custom icon.',
    icon: <StarIcon filled size={16} />,
  },
};

export const NoIcon: Story = {
  args: {
    variant: 'warning',
    title: 'No icon',
    description: 'This alert has its icon suppressed.',
    icon: null,
  },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: {
    variant: 'danger',
    title: 'Keyboard & screen reader notes',
    description: 'Danger/warning alerts use role="alert" (assertive). Success/info use role="status" (polite). The dismiss button is focusable via Tab and activated with Enter or Space.',
    onClose: () => {},
  },
};

export const WithActions: Story = {
  args: { variant: 'danger', title: 'Your card was declined', description: 'Use another card to keep your place.', actionText: 'Use another card', onAction: () => {}, secondaryActionText: 'Get help', onSecondaryAction: () => {} },
};

export const Strong: Story = { args: { ...WithActions.args, emphasis: 'strong' } };

export const WithIllustration: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-large)' }}>
      {(['soft', 'strong'] as const).flatMap((emphasis) =>
        (['info', 'success', 'warning', 'danger'] as const).map((variant) => (
          <Alert key={emphasis + variant} illustration={<BadgePlaceholder />} emphasis={emphasis} variant={variant} title={variant} description="Message with a badge." onClose={() => {}} />
        ))
      )}
    </div>
  ),
};
