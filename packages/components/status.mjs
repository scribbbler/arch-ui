/**
 * How ready a component is, as people and AI helpers should hear it. See
 * decisions/0058-call-nothing-stable-before-version-1.md.
 *
 * "Stable" promises that nothing breaks without a new main version. Before version 1 we can't
 * promise that, so a finished component is "beta" until then.
 *
 * @param {string | undefined} status The status in the manifest.
 * @param {string} version The version in the package.json of `@superuikit/components`.
 * @returns {string | undefined}
 */
export function getShownStatus(status, version) {
  const isBeforeOne = !(Number.parseInt(version, 10) >= 1);
  return status === 'stable' && isBeforeOne ? 'beta' : status;
}
