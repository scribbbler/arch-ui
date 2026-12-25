import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button, FormControl, FormLabel, Input, ProgressSteps } from '@superuikit/components';
import { BrushIcon } from '@superuikit/icons/BrushIcon';
import { LocalShippingIcon } from '@superuikit/icons/LocalShippingIcon';
import { PaymentsIcon } from '@superuikit/icons/PaymentsIcon';

const steps = [
  { label: 'Account', description: 'Create your account' },
  { label: 'Profile', description: 'Set up your profile' },
  { label: 'Payment', description: 'Add payment method' },
  { label: 'Review', description: 'Confirm details' },
];

const simpleSteps = [
  { label: 'Account' },
  { label: 'Profile' },
  { label: 'Payment' },
  { label: 'Review' },
];

const meta = {
  title: 'Indicators and Status/ProgressSteps',
  component: ProgressSteps,
  args: {
    steps: simpleSteps,
    currentStep: 0,
  },
} satisfies Meta<typeof ProgressSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {
  args: { steps: simpleSteps, currentStep: 0 },
};

export const SecondStep: Story = {
  args: { steps: simpleSteps, currentStep: 1 },
};

export const ThirdStep: Story = {
  args: { steps: simpleSteps, currentStep: 2 },
};

export const AllComplete: Story = {
  args: { steps: simpleSteps, currentStep: 4 },
};

export const WithDescriptions: Story = {
  args: { steps, currentStep: 1 },
};

export const Horizontal: Story = {
  args: { steps: simpleSteps, currentStep: 2, orientation: 'horizontal' },
};

export const Vertical: Story = {
  args: { steps, currentStep: 1, orientation: 'vertical' },
};

export const VerticalLastStep: Story = {
  args: { steps, currentStep: 3, orientation: 'vertical' },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: { steps, currentStep: 2, orientation: 'horizontal' },
  parameters: {
    docs: {
      description: {
        story: 'Renders as an <ol> (ordered list) for semantic step sequence. The current step has aria-current="step". Completed steps show a checkmark character to convey state without relying on colour alone. The component is display-only and not interactive.',
      },
    },
  },
};

/* ─── Icons, dots, errors and content ────────────────────────────────────────── */

const order = [
  { label: 'Clay', description: 'Stoneware' },
  { label: 'Glaze', icon: <BrushIcon /> },
  { label: 'Gift note', isOptional: true },
  { label: 'Delivery', icon: <LocalShippingIcon /> },
  { label: 'Payment', icon: <PaymentsIcon /> },
];

export const Icons: Story = { args: { steps: order, currentStep: 1 } };

export const Dots: Story = { args: { steps: order, currentStep: 1, marker: 'dot' } };

export const DotsVertical: Story = { args: { steps: order, currentStep: 1, marker: 'dot', orientation: 'vertical' } };

export const WithAProblem: Story = {
  args: {
    steps: [{ label: 'Account' }, { label: 'Address', hasError: true, description: 'Add a zip code' }, { label: 'Payment' }, { label: 'Review' }],
    currentStep: 2,
  },
};

export const DotsWithAProblem: Story = { args: { ...WithAProblem.args, marker: 'dot' } };

function BookAClass() {
  const [step, setStep] = useState(0);
  const next = (label: string) => <Button size="compact" onClick={() => setStep(step + 1)}>{label}</Button>;
  return (
    <ProgressSteps
      orientation="vertical"
      currentStep={step}
      steps={[
        { label: 'Your name', content: <div style={{ display: 'grid', gap: '16px', justifyItems: 'start' }}><FormControl><FormLabel>Name</FormLabel><Input /></FormControl>{next('Next')}</div> },
        { label: 'What to bring', isOptional: true, content: next('Skip') },
        { label: 'Payment', content: next('Pay') },
      ]}
    />
  );
}

export const ContentInside: Story = { render: () => <BookAClass /> };
