import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Combobox } from '@superuikit/components';

const sampleOptions = [
  { id: 'us', label: 'United States' },
  { id: 'ca', label: 'Canada' },
  { id: 'uk', label: 'United Kingdom' },
  { id: 'de', label: 'Germany' },
  { id: 'fr', label: 'France' },
  { id: 'jp', label: 'Japan' },
  { id: 'au', label: 'Australia' },
  { id: 'br', label: 'Brazil' },
  { id: 'in', label: 'India' },
  { id: 'mx', label: 'Mexico' },
];

const disabledOptions = [
  { id: 'us', label: 'United States' },
  { id: 'ca', label: 'Canada' },
  { id: 'uk', label: 'United Kingdom', disabled: true },
  { id: 'de', label: 'Germany' },
  { id: 'fr', label: 'France', disabled: true },
];

const meta = {
  title: 'Input and Selection/Combobox',
  component: Combobox,
  argTypes: {
    size: { control: 'select', options: ['xsmall', 'small', 'medium', 'large'] },
    multi: { control: 'boolean' },
    creatable: { control: 'boolean' },
    clearable: { control: 'boolean' },
    searchable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
    positive: { control: 'boolean' },
  },
  args: {
    options: sampleOptions,
    size: 'medium',
    placeholder: 'Select a country...',
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Default ────────────────────────────────────────────────────────────────── */

export const Default: Story = {
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

/* ─── MultiSelect ────────────────────────────────────────────────────────────── */

export const MultiSelect: Story = {
  args: {
    multi: true,
    placeholder: 'Select countries...',
  },
  render: (args) => {
    const [value, setValue] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string[])}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

/* ─── Creatable ──────────────────────────────────────────────────────────────── */

export const Creatable: Story = {
  args: {
    creatable: true,
    placeholder: 'Select or create...',
  },
  render: (args) => {
    const [options, setOptions] = useState(sampleOptions);
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        options={options}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onCreate={(label) => {
          const id = label.toLowerCase().replace(/\s+/g, '-');
          setOptions((prev) => [...prev, { id, label }]);
          setValue(id);
        }}
      />
    );
  },
};

/* ─── Searchable ─────────────────────────────────────────────────────────────── */

export const Searchable: Story = {
  args: {
    searchable: true,
    placeholder: 'Type to search...',
  },
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

/* ─── Disabled ───────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  render: (args) => (
    <Combobox
      {...args}
      value="us"
      inputValue=""
      onChange={() => {}}
      onInputChange={() => {}}
    />
  ),
};

/* ─── Error ──────────────────────────────────────────────────────────────────── */

export const Error: Story = {
  args: {
    error: true,
    placeholder: 'Please select a country',
  },
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

export const SizeXSmall: Story = {
  name: 'Size XSmall',
  args: { size: 'xsmall' },
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

export const SizeSmall: Story = {
  args: { size: 'small' },
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

export const SizeMedium: Story = {
  args: { size: 'medium' },
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

export const SizeLarge: Story = {
  args: { size: 'large' },
  render: (args) => {
    const [value, setValue] = useState<string>('');
    const [inputValue, setInputValue] = useState('');
    return (
      <Combobox
        {...args}
        value={value}
        onChange={(v) => setValue(v as string)}
        inputValue={inputValue}
        onInputChange={setInputValue}
      />
    );
  },
};

/* ─── Groups, pictures, long lists ───────────────────────────────────────────── */

const swatch = (color: string) => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill={`var(--color-${color})`} />
  </svg>
);

export const GroupsAndPictures: Story = {
  args: {
    'aria-label': 'Color',
    placeholder: 'Search for a color',
    options: [
      { id: 'coral', label: 'Coral', group: 'Warm', description: 'Orange', media: swatch('orange-400') },
      { id: 'amber', label: 'Amber', group: 'Warm', description: 'Dark yellow', media: swatch('yellow-400') },
      { id: 'teal', label: 'Teal', group: 'Cool', description: 'Blue and green', media: swatch('teal-500') },
    ],
  },
};

export const SomethingNew: Story = {
  args: { 'aria-label': 'Countries', multi: true, creatable: true, defaultValue: ['us', 'Iceland'] },
};

export const FiveThousandOptions: Story = {
  args: {
    'aria-label': 'File',
    options: Array.from({ length: 5000 }, (_, i) => ({ id: String(i), label: `File ${i + 1}` })),
    defaultValue: '2499',
  },
};

export const Loading: Story = { args: { 'aria-label': 'Team', options: [], loading: true } };
export const ReadOnly: Story = { args: { 'aria-label': 'Country', readOnly: true, defaultValue: 'us' } };

/** Opens in a sheet when the window is narrower than 600px. */
export const SheetOnAPhone: Story = {
  args: { 'aria-label': 'Country', phoneLayout: 'sheet', multi: true, defaultValue: ['us'] },
};

export const DialogOnAPhone: Story = {
  args: { 'aria-label': 'Country', phoneLayout: 'dialog' },
};

export const ChosenOption: Story = {
  render: () => {
    const [value, setValue] = useState('ca');
    return (
      <Combobox
        aria-label="Country"
        searchable={false}
        options={sampleOptions}
        value={value}
        onChange={(next) => setValue(next as string)}
      />
    );
  },
};
