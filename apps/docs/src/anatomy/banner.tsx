import React from 'react';
import { Banner } from '../../../../packages/components/src/Banner';
import { nothing, type AnatomyData } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

export default [
  {
    caption: 'With an icon',
    width: 'medium',
    show: () => (
      <Banner title="Title" actionText="Action" onAction={nothing} onClose={nothing}>
        Message
      </Banner>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'A wide row for one message.',
        find: '.superui-banner',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message, unless a badge or a picture takes its place.',
        find: '.superui-banner__status-icon',
        side: 'bottom',
        narrowSide: 'start',
      },
      {
        name: 'Title',
        need: 'optional',
        use: 'Says it in a few words.',
        find: '.superui-banner__title',
        side: 'top',
      },
      {
        name: 'Message',
        need: 'optional',
        use: 'Says more, when the title isn’t enough.',
        find: '.superui-banner__content',
        side: 'bottom',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'Takes people there.',
        find: '.superui-banner__action',
        side: 'bottom',
      },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the banner away.',
        find: '.superui-banner__close',
        side: 'bottom',
        narrowSide: 'end',
      },
    ],
  },
  {
    caption: 'With a badge',
    width: 'medium',
    show: () => (
      <Banner illustration={<ExampleBadge name="information" size={40} />} title="Title" actionText="Action" onAction={nothing}>
        Message
      </Banner>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'A wide row for one message.', find: '.superui-banner' },
      {
        name: 'Badge',
        need: 'optional',
        use: 'A small drawing in the place of the icon, for a banner that people should notice.',
        find: '.superui-illustration-slot',
        side: 'bottom',
        narrowSide: 'start',
      },
      { name: 'Title', need: 'optional', use: 'Says it in a few words.', find: '.superui-banner__title', side: 'top' },
      {
        name: 'Message',
        need: 'optional',
        use: 'Says more, when the title isn’t enough.',
        find: '.superui-banner__content',
        side: 'bottom',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'Takes people there.',
        find: '.superui-banner__action',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
