import React, { useEffect, useRef, useState } from 'react';
import { Alert } from '../../../../../packages/components/src/Alert';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Box } from '../../../../../packages/components/src/Box';
import { Breadcrumbs } from '../../../../../packages/components/src/Breadcrumbs';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { FormControl, FormCounter, FormErrorMessage, FormHelperText, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { RadioGroup } from '../../../../../packages/components/src/RadioGroup';
import { RadioV2 } from '../../../../../packages/components/src/RadioV2';
import { Select } from '../../../../../packages/components/src/Select';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Textarea } from '../../../../../packages/components/src/Textarea';
import { formatCount, formatDay, formatPrice } from '../travel/format';
import { StayPicture } from '../travel/StayPicture';
import { getStop, type Stay } from '../travel/stays';
import { getPrice, PriceList } from './BookingBox';
import type { TripSearch } from './SearchBar';

const LONGEST_NOTE = 200;
const STEPS = [{ label: 'Your details' }, { label: 'Payment' }, { label: 'Done' }];

export interface BookingPageProps {
  stay: Stay;
  search: TripSearch;
  onDone: () => void;
}

/** Two steps: who you are, and a payment that is not real. */
export function BookingPage({ stay, search, onDone }: BookingPageProps) {
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState({ name: '', email: '', train: '15:22', note: '' });
  const [isAsked, setIsAsked] = useState(false);
  const [card, setCard] = useState('works');
  const [payment, setPayment] = useState<'ready' | 'busy' | 'declined'>('ready');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const isFirst = useRef(true);
  const { start, end } = search.dates;
  const total = formatPrice(getPrice(stay, search).total);

  const hasName = details.name.trim() !== '';
  const hasEmail = /^\S+@\S+\.\S+$/.test(details.email);

  useEffect(() => {
    if (!isFirst.current) titleRef.current?.focus();
    isFirst.current = false;
  }, [step]);

  /* Waiting stops when people leave this page. */
  useEffect(() => {
    if (payment !== 'busy') return;
    const timer = setTimeout(() => (card === 'works' ? onDone() : setPayment('declined')), 1400);
    return () => clearTimeout(timer);
  }, [payment, card, onDone]);

  const handleDetails = (event: React.FormEvent) => {
    event.preventDefault();
    setIsAsked(true);
    if (hasName && hasEmail) setStep(1);
    else (hasName ? emailRef : nameRef).current?.focus();
  };

  const change = (key: keyof typeof details) => (event: { target: { value: string } }) => setDetails({ ...details, [key]: event.target.value });

  return (
    <div className="travel-centered">
      <Box paddingY="spacing-layout-content-gap">
        <Stack gap="spacing-layout-content-gap">
          <Breadcrumbs items={[{ label: 'Stays', href: '#/stays' }, { label: stay.name, href: `#/stays/${stay.id}` }, { label: 'Booking' }]} />
          <Heading size="large">Book {stay.name}</Heading>
          <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-layout-section-gap" align="start">
            <GridItem span={{ base: 1, xlarge: 7 }}>
              <Stack gap="spacing-layout-content-gap">
                <ProgressSteps steps={STEPS} currentStep={step} />
                <Heading ref={titleRef} level={2} size="small" tabIndex={-1}>
                  {STEPS[step].label}
                </Heading>

                {step === 0 ? (
                  <form noValidate onSubmit={handleDetails}>
                    <Stack gap="spacing-component-medium">
                      <Alert
                        title="Try it with a made-up person"
                        description="This is a demo. What you type stays on this page and is gone when you close it."
                      />
                      <div>
                        <Button kind="secondary" onClick={() => setDetails({ ...details, name: 'Noor Vey', email: 'noor@example.com' })}>
                          Fill in for me
                        </Button>
                      </div>
                    </Stack>
                    <Box paddingY="spacing-component-xlarge">
                      <FormControl required invalid={isAsked && !hasName}>
                        <FormLabel>Name</FormLabel>
                        <Input ref={nameRef} value={details.name} onChange={change('name')} autoComplete="off" />
                        <FormErrorMessage>Write your name.</FormErrorMessage>
                      </FormControl>
                      <FormControl required invalid={isAsked && !hasEmail}>
                        <FormLabel>Email</FormLabel>
                        <Input ref={emailRef} type="email" value={details.email} onChange={change('email')} autoComplete="off" />
                        <FormHelperText>For the door code.</FormHelperText>
                        <FormErrorMessage>Write an email address, such as noor@example.com.</FormErrorMessage>
                      </FormControl>
                      <FormControl>
                        <FormLabel>Your train</FormLabel>
                        <Select value={details.train} onChange={change('train')}>
                          {['13:22', '15:22', '17:22', '19:22'].map((time) => (
                            <option key={time} value={time}>
                              Arrives at {time}
                            </option>
                          ))}
                        </Select>
                      </FormControl>
                      <FormControl optional>
                        <FormLabel endContent={<FormCounter count={details.note.length} max={LONGEST_NOTE} />}>Message to {stay.host}</FormLabel>
                        <Textarea rows={3} value={details.note} onChange={change('note')} />
                      </FormControl>
                    </Box>
                    <Button type="submit" size="large">
                      Go to payment
                    </Button>
                  </form>
                ) : (
                  <Stack gap="spacing-component-xlarge">
                    <Alert
                      variant="warning"
                      title="No real payment"
                      description="This is a demo, so there is nowhere to type a card number. Choose one of our demo cards. No money moves."
                    />
                    {payment === 'declined' && (
                      <Alert
                        variant="danger"
                        title="The card was declined"
                        description="Nothing was paid, and your dates are still free. Choose the other demo card and pay again."
                      />
                    )}
                    <RadioGroup legend="Demo card" name="card" value={card} onChange={setCard} disabled={payment === 'busy'}>
                      <RadioV2 value="works" label="Card that works" description="The booking goes through." />
                      <RadioV2 value="declined" label="Card that is declined" description="You see what happens when a payment fails." />
                    </RadioGroup>
                    <Inline gap="spacing-component-medium">
                      <Button size="large" isLoading={payment === 'busy'} loadingText="Paying" onClick={() => setPayment('busy')}>
                        Pay {total} (demo)
                      </Button>
                      <Button size="large" kind="tertiary" disabled={payment === 'busy'} onClick={() => setStep(0)}>
                        Back to your details
                      </Button>
                    </Inline>
                  </Stack>
                )}
              </Stack>
            </GridItem>

            <GridItem span={{ base: 1, xlarge: 5 }}>
              <Card>
                <AspectRatioBox aspectRatio={2}>
                  <StayPicture stay={stay} />
                </AspectRatioBox>
                <CardBody>
                  <Stack gap="spacing-component-large">
                    <Stack gap="spacing-component-xsmall">
                      <Heading level={2} size="xsmall">
                        {stay.name}
                      </Heading>
                      <Paragraph color="color-text-subtle">
                        {getStop(stay.stop).name}, {stay.walk} min walk
                      </Paragraph>
                      {start && end && (
                        <Paragraph>
                          {formatDay(start)} to {formatDay(end)}, {formatCount(Math.min(search.guests, stay.sleeps), 'guest')}
                        </Paragraph>
                      )}
                    </Stack>
                    <PriceList stay={stay} search={search} />
                  </Stack>
                </CardBody>
              </Card>
            </GridItem>
          </Grid>
        </Stack>
      </Box>
    </div>
  );
}
