/* The live examples on the page of Typography. */
import React from 'react';
import { Label } from '../../../../packages/components/src/Label';
import { NamedSamples } from '../components/Samples';

const LABELS = [
  { name: 'Large', size: 'large', words: 'Mei Tanaka' },
  { name: 'Medium', size: 'medium', words: 'Email' },
  { name: 'Small', size: 'small', words: 'May 2' },
  { name: 'XSmall', size: 'xsmall', words: '3 of 12' },
] as const;

/** All four sizes of a label. */
export function LabelStyles(): React.ReactElement {
  return <NamedSamples items={LABELS.map(({ name, size, words }) => ({ name, sample: <Label size={size}>{words}</Label> }))} />;
}
