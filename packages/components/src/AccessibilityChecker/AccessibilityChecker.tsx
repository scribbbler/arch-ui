import { useEffect, useState, type ComponentType } from 'react';

declare const process: { env: { NODE_ENV?: string } };

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type AccessibilityCheckerCorner = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export interface AccessibilityCheckerProps {
  /** The corner of the window it starts in. People can move it. Defaults to 'bottom-start'. */
  corner?: AccessibilityCheckerCorner;
  /** Shows the list right away, not only the button. Defaults to false. */
  defaultIsOpen?: boolean;
  /** The ids of rules to leave out, such as ['region']. The list shows the name of each rule. */
  ignore?: readonly string[];
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AccessibilityChecker
 *
 * A tool for the people who build an app. While they work, it checks the page and lists what
 * makes it hard to use for some people, in plain words. Automatic checks find only some
 * problems, so an empty list doesn't mean that a page is accessible.
 *
 * It only works in development. The tool and axe-core load on demand, inside a branch that a
 * production build removes. See decisions/0052-check-accessibility-while-building.md.
 *
 * @example
 * <App />
 * <AccessibilityChecker />
 */
function AccessibilityChecker(props: AccessibilityCheckerProps) {
  const [Checker, setChecker] = useState<ComponentType<AccessibilityCheckerProps> | null>(null);

  useEffect(() => {
    /* Keep this comparison and the import in one block. Bundlers then drop both. */
    if (process.env.NODE_ENV === 'development') {
      let isGone = false;
      void import('./Checker').then((module) => {
        if (!isGone) setChecker(() => module.Checker);
      });
      return () => {
        isGone = true;
      };
    }
    return undefined;
  }, []);

  return Checker && <Checker {...props} />;
}

export { AccessibilityChecker };
export default AccessibilityChecker;
