import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { BackHandIcon } from '@superuikit/icons/BackHandIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { Button } from '../../../../../packages/components/src/Button';
import { ButtonDock } from '../../../../../packages/components/src/ButtonDock';
import { ButtonGroup } from '../../../../../packages/components/src/ButtonGroup';
import { ButtonTimed } from '../../../../../packages/components/src/ButtonTimed';
import { Calendar } from '../../../../../packages/components/src/Calendar';
import { Checkbox } from '../../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../../packages/components/src/CheckboxGroup';
import { CountryPicker } from '../../../../../packages/components/src/CountryPicker';
import { Datepicker } from '../../../../../packages/components/src/Datepicker';
import { DurationPicker } from '../../../../../packages/components/src/DurationPicker';
import { FileUpload } from '../../../../../packages/components/src/FileUpload';
import { FloatingButton } from '../../../../../packages/components/src/FloatingButton';
import { FieldGroup, FormControl, FormHelperText, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Input } from '../../../../../packages/components/src/Input';
import { PaymentCard } from '../../../../../packages/components/src/PaymentCard';
import { PaymentCardCode } from '../../../../../packages/components/src/PaymentCardCode';
import { PaymentCardExpiry } from '../../../../../packages/components/src/PaymentCardExpiry';
import { PhoneInput } from '../../../../../packages/components/src/PhoneInput';
import { PinCode } from '../../../../../packages/components/src/PinCode';
import { Radio } from '../../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../../packages/components/src/RadioGroup';
import { Rating } from '../../../../../packages/components/src/Rating';
import { SearchField } from '../../../../../packages/components/src/SearchField';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Select } from '../../../../../packages/components/src/Select';
import { SlideButton } from '../../../../../packages/components/src/SlideButton';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { Textarea } from '../../../../../packages/components/src/Textarea';
import { Tile } from '../../../../../packages/components/src/Tile';
import { TileGroup } from '../../../../../packages/components/src/TileGroup';
import { Timepicker } from '../../../../../packages/components/src/Timepicker';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import { nothing, type Pictures } from './types';

/** Buttons, choices and form fields. */
export const controls: Pictures = {
  button: { show: () => <Button startEnhancer={<AddIcon />}>Book class</Button> },
  'button-dock': {
    show: () => (
      <ButtonDock
        position="sticky"
        note="Free to cancel until Friday"
        primaryAction={<Button>Book this class</Button>}
      />
    ),
  },
  'button-group': {
    show: () => (
      <ButtonGroup aria-label="Time of day" selected={0} onChange={nothing}>
        <Button>Morning</Button>
        <Button>Afternoon</Button>
      </ButtonGroup>
    ),
  },
  'floating-button': {
    show: () => (
      <div className="docs-picture__stack">
        <FloatingButton icon={<AddIcon />} label="New booking" corner="none" />
        <FloatingButton icon={<AddIcon />} label="New booking" showLabel kind="neutral" corner="none" />
      </div>
    ),
  },
  'sliding-button': { show: () => <SlideButton onConfirm={nothing}>Slide to book</SlideButton> },
  'timed-button': {
    show: () => (
      <ButtonTimed initialTime={30} isPaused onTimeout={nothing}>
        Confirm my wheel
      </ButtonTimed>
    ),
  },

  checkbox: {
    show: () => (
      <CheckboxGroup legend="Which days suit you?" value={['mon']} onChange={nothing}>
        <Checkbox value="mon">Monday</Checkbox>
        <Checkbox value="wed">Wednesday</Checkbox>
      </CheckboxGroup>
    ),
  },
  radio: {
    show: () => (
      <RadioGroup legend="Size of the bowl" name="picture-size" value="m" onChange={nothing}>
        <Radio value="s">Small</Radio>
        <Radio value="m">Medium</Radio>
      </RadioGroup>
    ),
  },
  'segmented-control': {
    show: () => (
      <SegmentedControl
        aria-label="Period"
        activeId="week"
        onChange={nothing}
        options={[
          { id: 'day', label: 'Day' },
          { id: 'week', label: 'Week' },
          { id: 'month', label: 'Month' },
        ]}
      />
    ),
  },
  slider: { show: () => <Slider aria-label="Volume" value={60} onChange={nothing} /> },
  'star-rating': { show: () => <Rating aria-label="Rate this class" value={4} onChange={nothing} /> },
  stepper: { show: () => <Stepper aria-label="Bowls" value={2} onChange={nothing} /> },
  tile: {
    show: () => (
      <TileGroup legend="Class" value="wheel" onChange={nothing}>
        <Tile value="wheel" label="Wheel" media={<LocalCafeIcon />} />
        <Tile value="hand" label="By hand" media={<BackHandIcon />} />
      </TileGroup>
    ),
  },
  toggle: {
    show: () => (
      <Toggle checked onChange={nothing}>
        Remind me before a class
      </Toggle>
    ),
  },

  calendar: { isWide: true, show: () => <Calendar aria-label="Class date" value={new Date(2026, 2, 12)} onChange={nothing} /> },
  combobox: {
    show: () => (
      <FormControl>
        <FormLabel>Clay</FormLabel>
        <Input placeholder="Search for a clay" />
      </FormControl>
    ),
  },
  'country-picker': {
    show: () => (
      <FormControl>
        <FormLabel>Country</FormLabel>
        <CountryPicker value="PT" onChange={nothing} />
      </FormControl>
    ),
  },
  'date-picker': {
    show: () => (
      <FormControl>
        <FormLabel>Class date</FormLabel>
        <Datepicker value={new Date(2026, 2, 12)} onChange={nothing} />
      </FormControl>
    ),
  },
  'duration-picker': {
    show: () => (
      <FormControl>
        <FormLabel>Time in the kiln</FormLabel>
        <DurationPicker value={90} onChange={nothing} />
      </FormControl>
    ),
  },
  'file-upload': {
    show: () => (
      <FileUpload>
        <span>
          Drop photos here, or <strong>choose them</strong>
        </span>
      </FileUpload>
    ),
  },
  'form-field': {
    show: () => (
      <FormControl>
        <FormLabel>Email</FormLabel>
        <Input />
        <FormHelperText>We’ll send your booking here.</FormHelperText>
      </FormControl>
    ),
  },
  input: {
    show: () => (
      <FormControl>
        <FormLabel>Full name</FormLabel>
        <Input defaultValue="Ada Clay" />
      </FormControl>
    ),
  },
  'input-mask': {
    show: () => (
      <FormControl>
        <FormLabel>Class code</FormLabel>
        <Input defaultValue="KS-2041" />
      </FormControl>
    ),
  },
  'payment-card': {
    show: () => (
      <FormControl>
        <FormLabel>Card</FormLabel>
        <FieldGroup>
          <PaymentCard />
          <PaymentCardExpiry />
          <PaymentCardCode />
        </FieldGroup>
      </FormControl>
    ),
  },
  'phone-input': { show: () => <PhoneInput aria-label="Phone" /> },
  'pin-code': { show: () => <PinCode aria-label="Code" length={4} value="24" onChange={nothing} /> },
  'search-field': {
    show: () => <SearchField aria-label="Search classes" placeholder="Search classes" isLandmark={false} />,
  },
  select: {
    show: () => (
      <FormControl>
        <FormLabel>Class</FormLabel>
        <Select placeholder="Choose a class">
          <option value="wheel">Wheel throwing</option>
        </Select>
      </FormControl>
    ),
  },
  textarea: {
    show: () => (
      <FormControl>
        <FormLabel>Anything we should know?</FormLabel>
        <Textarea rows={2} />
      </FormControl>
    ),
  },
  'time-picker': {
    show: () => (
      <FormControl>
        <FormLabel>Class starts</FormLabel>
        <Timepicker value="09:30 AM" onChange={nothing} />
      </FormControl>
    ),
  },
};
