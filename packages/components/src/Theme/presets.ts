import { createTheme } from './createTheme';
import type { Theme } from './types';

export const LightTheme: Theme = createTheme({
  name: 'Super UI Light',
  colorScheme: 'light',
});

export const DarkTheme: Theme = createTheme({
  name: 'Super UI Dark',
  colorScheme: 'dark',
});
