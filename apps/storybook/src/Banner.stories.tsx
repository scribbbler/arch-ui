import type { Meta, StoryObj } from '@storybook/react';
import { Banner } from '@superuikit/components';
import { BadgePlaceholder } from './Placeholder';

const meta = {
  title: 'Messaging/Banner',
  component: Banner,
  args: {
    children: 'This is a banner message.',
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {
  args: { variant: 'info', children: 'New features are available. Check the changelog.' },
};

export const Success: Story = {
  args: { variant: 'success', children: 'Deployment completed successfully.' },
};

export const Warning: Story = {
  args: { variant: 'warning', children: 'Scheduled maintenance on Saturday 10 pm - 2 am UTC.' },
};

export const Danger: Story = {
  args: { variant: 'danger', children: 'Service outage detected. Our team is investigating.' },
};

export const WithOnClose: Story = {
  args: {
    variant: 'info',
    children: 'We use cookies to improve your experience.',
    onClose: () => {},
  },
};

export const WithoutOnClose: Story = {
  args: {
    variant: 'warning',
    children: 'This banner cannot be dismissed.',
  },
};

export const WithAction: Story = {
  args: {
    variant: 'warning',
    children: 'Your card expires this month.',
    actionText: 'Update card',
    onAction: () => {},
    onClose: () => {},
  },
};

export const NoIcon: Story = {
  args: {
    variant: 'info',
    children: 'This banner has its icon hidden.',
    icon: null,
  },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: {
    variant: 'danger',
    children: 'Danger and warning banners use role="alert" (assertive). Success and info use role="status" (polite). The dismiss button is reachable via Tab and activated with Enter or Space.',
    onClose: () => {},
  },
};

export const Strong: Story = {
  args: { variant: 'warning', emphasis: 'strong', title: 'The office is closed on Monday', children: 'We are putting in new desks.', actionText: 'See dates', onAction: () => {}, secondaryActionText: 'Hide', onSecondaryAction: () => {}, actionPlacement: 'below' },
};

export const WithIllustration: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-large)' }}>
      {(['soft', 'strong'] as const).flatMap((emphasis) =>
        (['info', 'success', 'warning', 'danger'] as const).map((variant) => (
          <Banner key={emphasis + variant} illustration={<BadgePlaceholder />} emphasis={emphasis} variant={variant} title={variant} onClose={() => {}}>Message with a badge.</Banner>
        ))
      )}
    </div>
  ),
};
