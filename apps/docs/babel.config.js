/**
 * How the website compiles its code: the preset of Docusaurus, with one change for our own files.
 *
 * The preset treats everything after `...` as an array. `[...new Set()]` then became an array with a Set in it, and
 * an Accordion never opened again. Packages from others keep the preset as it is: some are in the older CommonJS
 * format, and break when Babel adds an import to them.
 */
module.exports = {
  presets: [require.resolve('@docusaurus/core/lib/babel/preset')],
  overrides: [{ exclude: /[\\/]node_modules[\\/]/, assumptions: { iterableIsArray: false } }],
};
