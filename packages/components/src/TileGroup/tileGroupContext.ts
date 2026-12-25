import { createContext, useContext } from 'react';

/* Not part of the public API. */

export interface TileGroupContextValue {
  multiple: boolean;
  name: string;
  values: string[];
  onToggle: (value: string, checked: boolean) => void;
  disabled: boolean;
  invalid: boolean;
  required: boolean;
}

export const TileGroupContext = createContext<TileGroupContextValue | null>(null);

export const useTileGroup = () => useContext(TileGroupContext);
