/* The live examples on the page of Forms. */
import React, { useEffect, useRef, useState } from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Input } from '../../../../packages/components/src/Input';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Select } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import { Field } from './form-field';

type Errors = Partial<Record<'name' | 'email' | 'day', string>>;

function findErrors(data: FormData): Errors {
  const errors: Errors = {};
  if (!data.get('name')) errors.name = 'Write your name, so we know who is coming.';
  if (!/^\S+@\S+\.\S+$/.test(String(data.get('email')))) errors.email = 'Write your whole email address, like ada@example.com';
  if (!data.get('day')) errors.day = 'Choose a day.';
  return errors;
}

/** The one on top: a form that says what is missing, and goes there. */
export function EventForm(): React.ReactElement {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [place, setPlace] = useState('here');
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = findErrors(new FormData(event.currentTarget));
    setErrors(next);
    setIsSent(Object.keys(next).length === 0);
  };

  return (
    <form ref={form} noValidate onSubmit={send}>
      <Stack gap="spacing-component-small">
        <div>
          <Field id="event-name" label="Name" required error={errors.name}>
            <Input name="name" autoComplete="name" />
          </Field>
          <Field id="event-email" label="Email" required hint="We send your confirmation here." error={errors.email}>
            <Input name="email" type="email" autoComplete="email" />
          </Field>
          <Field id="event-day" label="Day" required error={errors.day}>
            <Select name="day" placeholder="Choose a day" defaultValue="">
              <option value="tue">Tuesday, March 3</option>
              <option value="wed">Wednesday, March 4</option>
              <option value="thu">Thursday, March 5</option>
            </Select>
          </Field>
        </div>
        <Stack gap="spacing-component-xlarge">
          <RadioGroup legend="How will you join?" name="place" value={place} onChange={setPlace}>
            <Radio value="here">In person</Radio>
            <Radio value="online">Online</Radio>
          </RadioGroup>
          <Checkbox name="news">Tell me about other events</Checkbox>
          <div>
            <Button type="submit">Sign up for the event</Button>
          </div>
          {isSent && <Alert variant="success" title="You are signed up" description="This is an example, so nothing was sent." />}
        </Stack>
      </Stack>
    </form>
  );
}
