import type { StorybookConfig } from '@storybook/react-vite';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const interLicense = createRequire(__filename).resolve('@fontsource-variable/inter/LICENSE');

/* A Storybook that is online as a test asks search engines to stay away with STORYBOOK_NO_INDEX=true. */
const addNoIndex = (head = '') =>
  process.env.STORYBOOK_NO_INDEX === 'true' ? `${head}\n<meta name="robots" content="noindex, nofollow">` : head;

const config: StorybookConfig = {
  stories: [
    '../src/**/*.stories.@(ts|tsx)',
    '../src/**/*.mdx',
  ],
  addons: [
    '@storybook/addon-essentials',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  core: {
    disableTelemetry: true,
  },
  managerHead: addNoIndex,
  previewHead: addNoIndex,
  viteFinal: async (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...config.resolve.alias,
      '@superuikit/components': resolve(__dirname, '../../../packages/components/src'),
    };
    /* The license of Inter comes along with the font. */
    config.plugins = [
      ...(config.plugins ?? []),
      {
        name: 'inter-license',
        apply: 'build',
        generateBundle() {
          this.emitFile({ type: 'asset', fileName: 'assets/inter-license.txt', source: readFileSync(interLicense) });
        },
      },
    ];
    if (process.env.STORYBOOK_BASE_PATH) {
      config.base = process.env.STORYBOOK_BASE_PATH;
    }
    return config;
  },
};

export default config;
