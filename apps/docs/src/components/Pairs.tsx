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
}

/** The build puts these on a component page, from its file in src/pairs. */
export default function Pairs({ pairs }: { pairs: Pair[] }): React.ReactElement {
  return (
    <>
      {pairs.map(({ do: good, dont: bad }) => (
        <Guidance.Grid key={good.reason}>
          <Guidance.Do description={good.reason}>{good.show()}</Guidance.Do>
          <Guidance.Dont description={bad.reason}>{bad.show()}</Guidance.Dont>
        </Guidance.Grid>
      ))}
    </>
  );
}
