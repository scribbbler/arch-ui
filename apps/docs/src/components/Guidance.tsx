import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';

/**
 * One good example next to one mistake, each with its reason. Use it only where seeing the
 * mistake teaches faster than a sentence. Pages about components, styles and patterns have their
 * pairs in src/pairs, and this draws them.
 *
 *   import Guidance from '@site/src/components/Guidance';
 *
 *   <Guidance.Grid>
 *     <Guidance.Do description="The button says what happens.">
 *       <Button>Send invoice</Button>
 *     </Guidance.Do>
 *     <Guidance.Dont description="People have to read the whole page to know what OK does.">
 *       <Button>OK</Button>
 *     </Guidance.Dont>
 *   </Guidance.Grid>
 */
/* A mistake can't be used, and nobody hears it: the reason says what is wrong. React 18 only
   knows `inert` as text. */
const LOCKED = { inert: '', 'aria-hidden': true } as Record<string, string | boolean>;

interface SideProps {
  /** The example. */
  children: React.ReactNode;
  /** It lies on the color of the page. Something gray would disappear on the gray panel. */
  hasBox?: boolean;
  /** The reason, in one sentence. */
  description: React.ReactNode;
}

interface GridProps {
  children: React.ReactNode;
  /** The examples are as wide as their side. */
  isFull?: boolean;
}

function Grid({ children, isFull = false }: GridProps): React.ReactElement {
  return <div className={isFull ? 'docs-guidance docs-guidance--full' : 'docs-guidance'}>{children}</div>;
}

/** The panel, and what is in it. */
function Example({ children, hasBox, isLocked }: { children: React.ReactNode; hasBox: boolean; isLocked: boolean }): React.ReactElement {
  return (
    <div className={`docs-guidance__example${hasBox ? ' docs-guidance__example--with-box' : ''}`} {...(isLocked ? LOCKED : {})}>
      {hasBox ? <div className="docs-guidance__box">{children}</div> : children}
    </div>
  );
}

/** With `isStill` it is a drawing, so nobody can press what is in it. */
function Do({ children, description, hasBox = false, isStill = false }: SideProps & { isStill?: boolean }): React.ReactElement {
  return (
    <div className="docs-guidance__side docs-guidance__side--do">
      <Example hasBox={hasBox} isLocked={isStill}>
        {children}
      </Example>
      <p className="docs-guidance__label">
        <CheckIcon size={20} />
        Do
      </p>
      <p className="docs-guidance__reason">{description}</p>
    </div>
  );
}

function Dont({ children, description, hasBox = false }: SideProps): React.ReactElement {
  return (
    <div className="docs-guidance__side docs-guidance__side--dont">
      <Example hasBox={hasBox} isLocked>
        {children}
      </Example>
      <p className="docs-guidance__label">
        <CloseIcon size={20} />
        Don’t
      </p>
      <p className="docs-guidance__reason">{description}</p>
    </div>
  );
}

const Guidance = { Grid, Do, Dont };
export default Guidance;
