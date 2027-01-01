import React from 'react';
import Guidance from './Guidance';

interface Example {
  show: () => React.ReactElement;
  /** The reason, in one short sentence. */
  reason: string;
}

/** Two examples of the same thing: one to follow, and the mistake people often make. */
export interface Pair {
  do: Example;
  dont: Example;
  /** The examples are as wide as their side, such as a map or a dialog. */
  isFull?: boolean;
  /**
   * Both examples lie on a white box in the gray panel. For something gray without a surface of its
   * own, such as a tag or a disabled button. A test finds the pairs that need it.
   */
  hasBox?: boolean;
  /** The examples are drawings of something that opens over the page. Nobody can press what is in them. */
  isStill?: boolean;
}

/** Pairs for each heading. The names are those of the headings on the page. */
export type PairGroups = Record<string, Pair[]>;

interface Props {
  /** The file of the page in src/pairs. With `export const hasBox = true`, all its pairs have the box. */
  from: { default: Pair[]; groups?: PairGroups; content?: PairGroups; hasBox?: boolean };
  /** Where they are from: `groups` go in Best practices, and `content` in the tab Content. */
  list?: 'groups' | 'content';
  /** The heading they are under. Without it, these are the first pairs of Best practices. */
  under?: string;
}

/** The build puts these on a component page, from its file in src/pairs. */
export default function Pairs({ from, list, under }: Props): React.ReactElement {
  const pairs = list && under ? (from[list]?.[under] ?? []) : from.default;
  return (
    <>
      {pairs.map(({ do: good, dont: bad, isFull, isStill, hasBox = from.hasBox }) => (
        <Guidance.Grid key={good.reason} isFull={isFull}>
          <Guidance.Do description={good.reason} hasBox={hasBox} isStill={isStill}>
            {good.show()}
          </Guidance.Do>
          <Guidance.Dont description={bad.reason} hasBox={hasBox}>{bad.show()}</Guidance.Dont>
        </Guidance.Grid>
      ))}
    </>
  );
}
