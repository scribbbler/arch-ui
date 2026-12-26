import React from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Badge } from '../../../../../packages/components/src/Badge';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Card } from '../../../../../packages/components/src/Card';
import { Divider } from '../../../../../packages/components/src/Divider';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { RowEnd } from '../travel/RowEnd';
import { Thread } from '../travel/Thread';
import type { Conversation } from './useInbox';

export interface MessagesProps {
  inbox: Conversation[];
  /** Which conversation is open. On a phone, nothing means the list. */
  openId?: string;
  getUnread: (conversation: Conversation) => number;
}

export function Messages({ inbox, openId, getUnread }: MessagesProps) {
  const open = inbox.find(({ id }) => id === openId) ?? inbox[0];
  return (
    <Grid columns={{ base: 1, xlarge: 3 }} gap="spacing-component-lg" align="start">
      <GridItem hide={{ base: Boolean(openId), xlarge: false }}>
        <Card>
          <List>
            {inbox.map((conversation) => {
              const { id, name, messages } = conversation;
              const last = messages[messages.length - 1];
              const unread = getUnread(conversation);
              return (
                <ListItem
                  key={id}
                  href={`#/messages/${id}`}
                  aria-current={conversation === open && openId ? 'page' : undefined}
                  artwork={<Avatar name={name} size="small" />}
                  endEnhancer={
                    unread ? (
                      <RowEnd>
                        <Badge variant="info" emphasis="strong" label={`${unread} new messages`}>
                          {unread}
                        </Badge>
                      </RowEnd>
                    ) : undefined
                  }
                >
                  <ListItemLabel description={last.from ? last.text : `You: ${last.text}`}>{name}</ListItemLabel>
                </ListItem>
              );
            })}
          </List>
        </Card>
      </GridItem>
      <GridItem span={{ base: 1, xlarge: 2 }} hide={{ base: !openId, xlarge: false }}>
        <Card>
          <div className="travel-inbox">
            <Box padding="spacing-component-lg">
              <Inline gap="spacing-component-md">
                <Grid>
                  <GridItem hide={{ base: false, xlarge: true }}>
                    <Button as="a" href="#/messages" kind="tertiary" size="compact" aria-label="Back to all messages" startEnhancer={<ArrowBackIcon />} />
                  </GridItem>
                </Grid>
                <Avatar name={open.name} size="small" />
                <Label as="h2" size="large">
                  {open.name}
                </Label>
              </Inline>
            </Box>
            <Divider />
            <Thread key={open.id} name={open.name} messages={open.messages} isTyping={open.isTyping} onSend={open.send} onRetry={open.retry} />
          </div>
        </Card>
      </GridItem>
    </Grid>
  );
}
