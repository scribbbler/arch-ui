import React, { useState } from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Button } from '../../../../../packages/components/src/Button';
import { Card } from '../../../../../packages/components/src/Card';
import { Dialog } from '../../../../../packages/components/src/Dialog';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { Sheet } from '../../../../../packages/components/src/Sheet';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import { RowEnd } from '../travel/RowEnd';

export interface ProfileProps {
  name: string;
  onRename: (name: string) => void;
  isOffline: boolean;
  onOffline: (isOffline: boolean) => void;
  onSignOut: () => void;
}

export function Profile({ name, onRename, isOffline, onOffline, onSignOut }: ProfileProps) {
  const [settings, setSettings] = useState({ trains: true, messages: true, ideas: false });
  const [open, setOpen] = useState<'name' | 'sign-out' | ''>('');
  const [draft, setDraft] = useState(name);
  const isEmpty = draft.trim() === '';

  const switches: { key: keyof typeof settings; label: string; description: string }[] = [
    { key: 'trains', label: 'Train changes', description: 'When your train is late or moves platform' },
    { key: 'messages', label: 'Messages', description: 'When your host writes' },
    { key: 'ideas', label: 'New stays', description: 'Once a month, no more' },
  ];

  return (
    <Stack gap="spacing-component-xl">
      <Inline gap="spacing-component-lg">
        <Avatar name={name} size="large" />
        <Stack gap="spacing-component-xs">
          <Heading level={2} size="small">
            {name}
          </Heading>
          <Paragraph size="small" color="color-text-subtle">
            3 trips since 2026
          </Paragraph>
        </Stack>
      </Inline>

      <Card>
        <List>
          <ListItem
            onClick={() => {
              setDraft(name);
              setOpen('name');
            }}
            endEnhancer={
              <RowEnd>
                <ChevronRightIcon />
              </RowEnd>
            }
          >
            <ListItemLabel description={name}>Name</ListItemLabel>
          </ListItem>
          <ListItem>
            <ListItemLabel description="noor@example.com">Email</ListItemLabel>
          </ListItem>
        </List>
      </Card>

      <Stack as="section" aria-labelledby="notifications" gap="spacing-component-md">
        <SectionHeading titleId="notifications" title="Notifications" size="small" />
        <Card>
          <List>
            {switches.map(({ key, label, description }) => (
              <ListItem key={key} control={<Toggle checked={settings[key]} onChange={(event) => setSettings({ ...settings, [key]: event.target.checked })} />}>
                <ListItemLabel description={description}>{label}</ListItemLabel>
              </ListItem>
            ))}
          </List>
        </Card>
      </Stack>

      <Stack as="section" aria-labelledby="demo" gap="spacing-component-md">
        <SectionHeading titleId="demo" title="Demo" size="small" />
        <Card>
          <List>
            <ListItem control={<Toggle checked={isOffline} onChange={(event) => onOffline(event.target.checked)} />}>
              <ListItemLabel description="See what the app does without a connection">Offline</ListItemLabel>
            </ListItem>
          </List>
        </Card>
      </Stack>

      <Button kind="secondary" fullWidth onClick={() => setOpen('sign-out')}>
        Sign out
      </Button>

      <Sheet
        isOpen={open === 'name'}
        onClose={() => setOpen('')}
        title="Name"
        hasUnsavedChanges={draft !== name}
        footer={
          <Button
            fullWidth
            disabled={isEmpty}
            onClick={() => {
              onRename(draft.trim());
              setOpen('');
            }}
          >
            Save
          </Button>
        }
      >
        <FormControl invalid={isEmpty}>
          <FormLabel>Your name</FormLabel>
          <Input value={draft} onChange={(event) => setDraft(event.target.value)} autoComplete="off" />
          <FormErrorMessage>Write your name, so your host knows who is coming.</FormErrorMessage>
        </FormControl>
      </Sheet>
      <Dialog
        isOpen={open === 'sign-out'}
        onClose={() => setOpen('')}
        onConfirm={() => {
          setOpen('');
          onSignOut();
        }}
        title="Sign out?"
        confirmLabel="Sign out"
        size="xsmall"
      >
        You need your door code today. Write it down, or stay signed in.
      </Dialog>
    </Stack>
  );
}
