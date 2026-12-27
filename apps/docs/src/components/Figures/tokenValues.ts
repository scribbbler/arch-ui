/** `{ "spacing-component-xsmall": "4px" }`, which the build fills in (see site/page-pieces.js). */
export interface TokenValues {
  values: string;
}

export const readValues = (values: string) => Object.entries(JSON.parse(values) as Record<string, string>);
