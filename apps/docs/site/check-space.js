/** Finds parts of a page that bring their own space around them. src/css/custom.css sets all of it. */

/** These stand between the parts of the site, not in the text of a page. */
const OUTSIDE_A_PAGE = ['.docs-footer', '.docs-external-link-icon'];

/** Boxes with space of their own above or below. `.docs-card__title` is inside a box, so it may. */
function findOwnSpace(css) {
  const rules = css.replace(/\/\*.*?\*\//gs, '').matchAll(/([^{};]+)\{([^{}]*)\}/g);
  return [...rules].flatMap(([, selector, body]) => {
    const box = selector.trim().match(/^\.(?:docs|icon)-[a-z]+(?:-[a-z]+)*(?:--[a-z-]+)?$/)?.[0];
    if (!box || OUTSIDE_A_PAGE.includes(box)) return [];
    return [...body.matchAll(/(?:^|[;\s])margin(-block(?:-start|-end)?|-top|-bottom)?:\s*([^;]+)/g)]
      .filter(([, , value]) => !/^0(\s|$)(?!.*var)/.test(value))
      .map(([, , value]) => `${box} ${value.trim()}`);
  });
}

/** The lines of a page with an example that has space around it, or with space made by hand. */
function findSpaceOnPage(content) {
  return content
    .split('\n')
    .flatMap((line, index) => (/^ {0,2}<\w+ style=\{\{[^}]*\bmargin(Block|Top|Bottom)?\w*: '[^0]|^(<br ?\/?>|---|&nbsp;)$/.test(line) ? [index + 1] : []));
}

export { findOwnSpace, findSpaceOnPage };
