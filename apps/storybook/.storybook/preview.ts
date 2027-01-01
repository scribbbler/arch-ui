import React from 'react';
import type { Preview } from '@storybook/react';
import '../../../packages/tokens/build/css/tokens.css';
import './inter.css';
import './overrides.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    accent: {
      description: 'Accent color',
      toolbar: {
        title: 'Accent',
        icon: 'paintbrush',
        items: [
          { value: 'black', title: 'Black accent' },
          { value: 'blue', title: 'Blue accent' },
          { value: 'purple', title: 'Purple accent' },
          { value: 'magenta', title: 'Magenta accent' },
          { value: 'teal', title: 'Teal accent' },
          { value: 'green', title: 'Green accent' },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: 'Density',
      toolbar: {
        title: 'Density',
        icon: 'component',
        items: [
          { value: 'comfortable', title: 'Comfortable' },
          { value: 'compact', title: 'Compact' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'LTR' },
          { value: 'rtl', title: 'RTL' },
        ],
        dynamicTitle: true,
      },
    },
    reducedMotion: {
      description: 'Reduced motion',
      toolbar: {
        title: 'Motion',
        icon: 'lightning',
        items: [
          { value: 'no-preference', title: 'Motion on' },
          { value: 'reduce', title: 'Reduced motion' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    accent: 'black',
    density: 'comfortable',
    direction: 'ltr',
    reducedMotion: 'no-preference',
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme || 'light';
      const direction = context.globals.direction || 'ltr';
      const reducedMotion = context.globals.reducedMotion || 'no-preference';

      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.setAttribute('data-accent', context.globals.accent || 'black');
      document.documentElement.setAttribute('data-density', context.globals.density || 'comfortable');
      document.documentElement.dir = direction;
      document.documentElement.classList.toggle('reduce-motion', reducedMotion === 'reduce');
      document.body.style.backgroundColor = 'var(--color-background-default)';
      document.body.style.color = 'var(--color-text-default)';

      return React.createElement(
        'div',
        { className: 'superui-storybook-container' },
        Story()
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Guides',
          ['Intro', 'Installation', '*'],
          '*',
          ['Docs', '*'],
        ],
      },
    },
  },
};

export default preview;
