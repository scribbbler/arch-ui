import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { FileUploaderBasic } from '../../../../packages/components/src/FileUploaderBasic';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressSteps } from '../../../../packages/components/src/ProgressSteps';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';
import '../samples/forms.css';

/** Fields with only a name. */
const showFields = (...labels: string[]) => () => (
  <Stack gap="spacing-component-large">
    {labels.map((label) => (
      <Field key={label} label={label}>
        <Input />
      </Field>
    ))}
  </Stack>
);

const showForm = (Fields: () => React.ReactElement, action: string) => () => (
  <Stack gap="spacing-component-large">
    <Fields />
    <Inline>
      <Button size="small">{action}</Button>
    </Inline>
  </Stack>
);

function Invitation() {
  const [way, setWay] = useState('email');
  return (
    <RadioGroup legend="Send the invitation" name="forms-invitation" value={way} onChange={setWay}>
      <Radio value="email">By email</Radio>
      <Radio value="letter">By letter</Radio>
    </RadioGroup>
  );
}

/** Says what is missing, and goes there. */
function Address() {
  const field = useRef<HTMLInputElement>(null);
  const [address, setAddress] = useState('');
  const [tries, setTries] = useState(0);
  const isMissing = !address.trim();
  useEffect(() => {
    if (tries > 0) field.current?.focus();
  }, [tries]);
  return (
    <Stack gap="spacing-component-large">
      <Field label="Address" error={isMissing ? 'Add your address, so we can send your order.' : undefined}>
        <Input ref={field} value={address} onChange={(event) => setAddress(event.target.value)} />
      </Field>
      <Inline>
        <Button size="small" onClick={() => isMissing && setTries(tries + 1)}>
          Place order
        </Button>
      </Inline>
    </Stack>
  );
}

function Gender() {
  const [answer, setAnswer] = useState('');
  return (
    <RadioGroup legend="Gender (optional)" name="forms-gender" value={answer} onChange={setAnswer}>
      <Radio value="woman">Woman</Radio>
      <Radio value="man">Man</Radio>
      <Radio value="own">In my own words</Radio>
      <Radio value="none">Prefer not to say</Radio>
    </RadioGroup>
  );
}

const showSizes = () => (
  <Stack gap="spacing-component-small">
    <Label as="p">T-shirt size</Label>
    <SegmentedControl
      aria-label="T-shirt size"
      defaultActiveId="m"
      options={[
        { id: 's', label: 'S' },
        { id: 'm', label: 'M' },
        { id: 'l', label: 'L' },
      ]}
    />
  </Stack>
);

const showPhotoForm = (name: string, date: string) => () => (
  <Stack gap="spacing-component-large">
    <Field label="Name of the pet">
      <Input defaultValue={name} />
    </Field>
    <Field label="Last seen">
      <Input defaultValue={date} />
    </Field>
    <Field label="Photo" error="This photo is too large. Choose one under 5 MB.">
      <FileUploaderBasic accept="image/*">Choose a photo</FileUploaderBasic>
    </Field>
  </Stack>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Questions: [
    {
      do: { show: () => <Invitation />, reason: 'Almost everyone wants an email, and changing it is easy.' },
      dont: {
        show: () => <Checkbox defaultChecked>Send me news</Checkbox>,
        reason: 'Few people want this. It is on, and they notice when the first email comes.',
      },
    },
    {
      isFull: true,
      do: { show: showForm(showFields('Name', 'Email'), 'Get the newsletter'), reason: 'All it takes to send a newsletter.' },
      dont: {
        show: () => (
          <div className="docs-forms-long">
            <Stack gap="spacing-component-large">
              {['Title', 'First name', 'Last name', 'Email', 'Phone', 'Company'].map((label, index) => (
                <Field key={label} label={label} optional={index !== 3}>
                  <Input />
                </Field>
              ))}
            </Stack>
          </div>
        ),
        reason: 'Most of these are optional, so why ask? Many people leave here.',
      },
    },
    {
      do: { show: () => <Gender />, reason: 'People can use their own words, or skip it.' },
      dont: {
        show: () => (
          <RadioGroup legend="Title" name="forms-title" value="" onChange={() => {}} required>
            <Radio value="mr">Mr.</Radio>
            <Radio value="ms">Ms.</Radio>
          </RadioGroup>
        ),
        reason: 'Two answers and no way around, for a course that doesn’t need to know.',
      },
    },
  ],
  Validation: [
    {
      isFull: true,
      do: { show: () => <Address />, reason: 'Press the button, and it takes people to what is missing.' },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Field label="Address">
              <Input />
            </Field>
            <Inline>
              <Button size="small" disabled>
                Place order
              </Button>
            </Inline>
          </Stack>
        ),
        reason: 'A gray button, and no word about why.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: { show: showPhotoForm('Biscuit', 'Friday, by the station'), reason: 'Only the photo needs another try. The rest is still there.' },
      dont: { show: showPhotoForm('', ''), reason: 'One wrong photo, and people have to type everything again.' },
      hasBox: true,
    },
  ],
  Layout: [
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-xlarge">
            {[
              ['Who is it for?', 'Name', 'Words on the card'],
              ['Where do we send it?', 'Street', 'City'],
            ].map(([title, ...labels]) => (
              <Stack key={title} gap="spacing-component-medium">
                <Label as="p" size="large">
                  {title}
                </Label>
                {showFields(...labels)()}
              </Stack>
            ))}
          </Stack>
        ),
        reason: 'Two short groups with a title. People know what comes next.',
      },
      dont: {
        show: showFields('Name', 'Words on the card', 'Street', 'City'),
        reason: 'One long row. Whose name is it, and whose street?',
      },
    },
    {
      isFull: true,
      do: { show: showFields('Name', 'Street', 'City'), reason: 'Straight down, so nobody misses a field.' },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            {[
              ['Name', 'Street'],
              ['City', 'Phone'],
            ].map((labels) => (
              <Inline key={labels[0]} wrap={false} gap="spacing-component-medium">
                {labels.map((label) => (
                  <Field key={label} label={label}>
                    <Input />
                  </Field>
                ))}
              </Inline>
            ))}
          </Stack>
        ),
        reason: 'The eye goes from side to side, and a field is easy to skip.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <ProgressSteps
              aria-label="Moving house"
              currentStep={1}
              steps={[{ label: 'Old home' }, { label: 'New home' }, { label: 'Date' }]}
            />
            {showForm(showFields('New address'), 'Continue')()}
          </Stack>
        ),
        reason: 'Three short pages, and people see how far they are.',
      },
      dont: {
        show: () => (
          <div className="docs-forms-long">
            {showFields('Old address', 'Last day there', 'Number on the meter', 'New address', 'First day there', 'Phone')()}
          </div>
        ),
        reason: 'One page that never seems to end.',
      },
      hasBox: true,
    },
  ],
  Fields: [
    {
      do: { show: showSizes, reason: 'One press, and there is nothing to spell.' },
      dont: {
        show: showFields('T-shirt size'),
        reason: 'Is it “M”, “medium” or “38”? People have to guess what fits.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="What happened?">
            <Textarea rows={4} defaultValue="The lamp came on Monday. The box was fine, but the glass was broken." />
          </Field>
        ),
        reason: 'The large field says that there is room for a story.',
      },
      dont: {
        show: () => (
          <Field label="What happened?">
            <Input defaultValue="The lamp came on Monday. The box was fine, but the glass was broken." />
          </Field>
        ),
        reason: 'One line for a story. People can’t read what they wrote.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="Full name">
            <Input defaultValue="Mai Ng" />
          </Field>
        ),
        reason: 'One field for the whole name, however long or short it is.',
      },
      dont: {
        show: () => (
          <Field label="Last name" error="Your last name needs at least 3 letters.">
            <Input defaultValue="Ng" />
          </Field>
        ),
        reason: 'Mai Ng can’t sign up with her own name.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-xsmall">
            <Field label="Address">
              <Input autoComplete="street-address" />
            </Field>
            <div className="docs-forms-offer">
              <Label>Ada Reed</Label>
              <Paragraph size="small">12 North Street, Leeds</Paragraph>
            </div>
          </Stack>
        ),
        reason: 'The browser offers the address. One press, and it is there.',
      },
      dont: {
        show: () => (
          <Field label="Address">
            <Input autoComplete="off" defaultValue="12 Nor" />
          </Field>
        ),
        reason: 'The form turned that off, so everyone types the whole address.',
      },
    },
  ],
};
