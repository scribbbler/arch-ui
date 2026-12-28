import React from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { Button } from '../../../../../packages/components/src/Button';
import { Checkbox } from '../../../../../packages/components/src/Checkbox';
import { FormControl, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Input } from '../../../../../packages/components/src/Input';
import { LightTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import LinkButton from './LinkButton';
import SectionTitle from './SectionTitle';

/* Files that agents get, and a rule out of each. They are made from the code, one for each component. */
const FILES = [
  { name: 'Input', rule: 'Always pair with a FormLabel' },
  { name: 'Checkbox', rule: 'Always provide visible label text' },
  { name: 'Button', rule: 'Use one primary button per view, dialog, or form' },
];

/** Someone asks, the agent reads, and the form is there. */
export default function Agents(): React.ReactElement {
  return (
    <section className="home__section home__agents" data-theme="dark" aria-labelledby="home-agents">
      <div className="home__inner">
        <SectionTitle
          id="home-agents"
          title="Made for AI agents too"
          text="Every component comes with a file your agent can read. It says what the component does and when to use it, so the agent doesn’t have to guess."
        >
          <LinkButton to="/get-started/ai-agents" size="large">
            Set up your agent
          </LinkButton>
        </SectionTitle>
        <div className="home__agent" aria-hidden="true" {...{ inert: '' }}>
          <div className="home__asks">
            <p className="home__ask">Make a sign-up form with Super UI</p>
            <ul className="home__reads">
              {FILES.map(({ name, rule }) => (
                <li key={name}>
                  <CheckIcon size={24} />
                  <span>{name}.txt</span>
                  <span className="home__rule">{rule}</span>
                </li>
              ))}
            </ul>
          </div>
          <ArrowForwardIcon className="home__agent-arrow" />
          <ThemeProvider theme={LightTheme} accent="blue">
            <div className="home__made">
              <Heading level={3} size="small">
                Create your account
              </Heading>
              <FormControl>
                <FormLabel>Name</FormLabel>
                <Input type="text" defaultValue="Ada Reed" />
              </FormControl>
              <FormControl>
                <FormLabel>Email</FormLabel>
                <Input type="email" defaultValue="ada@example.com" />
              </FormControl>
              <Checkbox defaultChecked>Send me news once a month</Checkbox>
              <Button fullWidth size="large">
                Sign up
              </Button>
            </div>
          </ThemeProvider>
        </div>
      </div>
    </section>
  );
}
