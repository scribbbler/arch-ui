import React from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { CampaignIcon } from '@superuikit/icons/CampaignIcon';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Alert } from '../../../../../packages/components/src/Alert';
import { Banner } from '../../../../../packages/components/src/Banner';
import { Button } from '../../../../../packages/components/src/Button';
import { Checkbox } from '../../../../../packages/components/src/Checkbox';
import { EmptyState } from '../../../../../packages/components/src/EmptyState';
import { Input } from '../../../../../packages/components/src/Input';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Menu } from '../../../../../packages/components/src/Menu';
import { MessageCard } from '../../../../../packages/components/src/MessageCard';
import { ModalBody, ModalFooter, ModalHeader } from '../../../../../packages/components/src/Modal';
import { ProgressBar } from '../../../../../packages/components/src/ProgressBar';
import { ProgressCircle } from '../../../../../packages/components/src/ProgressCircle';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { Skeleton } from '../../../../../packages/components/src/Skeleton';
import { Snackbar } from '../../../../../packages/components/src/Snackbar';
import { Spinner } from '../../../../../packages/components/src/Spinner';
import { SystemBanner } from '../../../../../packages/components/src/SystemBanner';
import { Toast } from '../../../../../packages/components/src/Toast';
import { nothing, type Pictures } from './types';

/**
 * Messages, waiting and panels.
 *
 * A panel opens on top of the whole page, so the real one can't sit in a small picture. Those
 * pictures use the panel's own styles and parts around the same content.
 */
export const messages: Pictures = {
  'accessibility-checker': {
    show: () => (
      <div className="docs-picture__stack">
        <div className="superui-checker__panel">
          <div className="superui-checker__header">
            <span className="superui-checker__heading">2 accessibility problems</span>
          </div>
          <List>
            <ListItem>
              <ListItemLabel>A button has no words</ListItemLabel>
            </ListItem>
            <ListItem>
              <ListItemLabel>Text is hard to see</ListItemLabel>
            </ListItem>
          </List>
        </div>
      </div>
    ),
  },
  alert: {
    show: () => (
      <Alert variant="danger" title="Your card was declined" description="Use another card to keep your place." />
    ),
  },
  announcer: { show: () => <CampaignIcon /> },
  banner: { isFull: true, show: () => <Banner>New spring classes are open.</Banner> },
  'message-card': {
    show: () => <MessageCard heading="Your bowl is ready" paragraph="Pick it up before Friday." buttonLabel="Plan a pickup" />,
  },
  snackbar: {
    show: () => <Snackbar message="Recipe deleted" actionLabel="Undo" onAction={nothing} onClose={nothing} />,
  },
  'system-banner': {
    isFull: true,
    show: () => (
      <SystemBanner variant="warning" icon>
        Online booking is slow right now.
      </SystemBanner>
    ),
  },
  toast: { show: () => <Toast variant="success" title="Recipe saved" onClose={nothing} /> },
  tooltip: {
    show: () => (
      <div className="docs-picture__stack">
        <div className="superui-tooltip docs-picture__in-place">Share this recipe</div>
        <Button kind="secondary" aria-label="Share" startEnhancer={<ShareIcon />} />
      </div>
    ),
  },
  tour: {
    isWide: true,
    show: () => (
      <div className="superui-tour docs-picture__in-place">
        <div className="superui-tour__header">
          <strong>Find a class</strong>
        </div>
        <div className="superui-tour__content">Search by day or teacher.</div>
        <div className="superui-tour__footer">
          <span className="superui-tour__count">1 of 3</span>
          <Button size="compact">Next</Button>
        </div>
      </div>
    ),
  },

  'empty-state': {
    isWide: true,
    show: () => <EmptyState title="No recipes yet" description="Save a glaze recipe to find it here." />,
  },
  'progress-bar': { show: () => <ProgressBar label="Uploading photos" value={65} showLabel /> },
  'progress-circle': { show: () => <ProgressCircle label="Uploading photos" size="large" value={40} showValue /> },
  'progress-steps': {
    show: () => (
      <ProgressSteps
        aria-label="Booking"
        currentStep={1}
        steps={[{ label: 'Class' }, { label: 'Date' }, { label: 'Payment' }]}
      />
    ),
  },
  skeleton: {
    show: () => (
      <div className="docs-picture__stack docs-picture__stack--wide">
        <Skeleton variant="rectangular" height="80px" />
        <Skeleton rows={2} />
      </div>
    ),
  },
  spinner: { show: () => <Spinner size="lg" aria-label="Loading" /> },

  dialog: {
    isWide: true,
    show: () => (
      <div className="superui-dialog docs-picture__in-place">
        <strong className="superui-dialog__title">Delete this recipe?</strong>
        <div className="superui-dialog__footer">
          <Button kind="tertiary">Keep it</Button>
          <Button kind="dangerPrimary">Delete</Button>
        </div>
      </div>
    ),
  },
  drawer: {
    isFull: true,
    show: () => (
      <div className="docs-picture__page docs-picture__page--end">
        <div className="superui-drawer superui-drawer--end superui-drawer--open superui-drawer--visible superui-drawer--no-animate superui-drawer--with-parts docs-picture__panel">
          <div className="superui-drawer__header">
            <strong className="superui-drawer__title">Filter</strong>
          </div>
          <div className="superui-drawer__body">
            <Checkbox checked onChange={nothing}>
              Monday
            </Checkbox>
          </div>
        </div>
      </div>
    ),
  },
  menu: {
    show: () => (
      <Menu
        aria-label="Class"
        items={[
          { label: 'Edit class', icon: <EditIcon /> },
          { label: 'Copy class', icon: <ContentCopyIcon /> },
          { label: 'Cancel class', icon: <DeleteIcon />, danger: true },
        ]}
      />
    ),
  },
  modal: {
    isWide: true,
    show: () => (
      <div className="superui-modal superui-modal--visible docs-picture__in-place">
        <ModalHeader onClose={nothing}>Edit recipe</ModalHeader>
        <ModalBody>
          <Input aria-label="Name" defaultValue="Celadon" />
        </ModalBody>
      </div>
    ),
  },
  'modal-full-screen': {
    isFull: true,
    show: () => (
      <div className="superui-modal superui-modal--visible superui-modal--full docs-picture__in-place">
        <ModalHeader onClose={nothing}>Edit recipe</ModalHeader>
        <ModalBody>
          <Input aria-label="Name" defaultValue="Celadon" />
        </ModalBody>
        <ModalFooter>
          <Button>Save</Button>
        </ModalFooter>
      </div>
    ),
  },
  popover: {
    show: () => (
      <div className="docs-picture__stack">
        <Button kind="secondary">Glaze options</Button>
        <div className="superui-popover docs-picture__in-place">
          <div className="superui-popover__padding">
            <Checkbox checked onChange={nothing}>
              Only food safe
            </Checkbox>
          </div>
        </div>
      </div>
    ),
  },
  sheet: {
    isFull: true,
    show: () => (
      <div className="docs-picture__page">
        <div className="superui-sheet docs-picture__panel docs-picture__panel--bottom">
          <div className="superui-sheet__top">
            <div className="superui-sheet__handle" />
            <div className="superui-sheet__header">
              <strong className="superui-sheet__title">Classes near you</strong>
            </div>
          </div>
          <div className="superui-sheet__body">
            <List>
              <ListItem endEnhancer={<ArrowForwardIcon size={20} />}>
                <ListItemLabel>Wheel throwing</ListItemLabel>
              </ListItem>
            </List>
          </div>
        </div>
      </div>
    ),
  },
};
