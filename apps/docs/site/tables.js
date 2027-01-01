/**
 * Prepares the tables of a page for a phone. A table with three or more columns has no room there, so
 * each row becomes a small block: the first cell is its title, and each of the others has the name of
 * its column above it. The styles are in src/css/custom.css, under "Tables".
 *
 * Tables with many numbers, from <SpecTable> or src/measurements, only make sense side by side. From
 * five columns on they stay as they are, and scroll in a box of their own.
 */
const FEWEST_COLUMNS = 3;
const MOST_NUMBERS = 4;
const NUMBERS = /^docs-(spec|value)-table$/;

const getText = (node) => node.value ?? node.children?.map(getText).join('') ?? '';
const findAll = (node, name) => (node.children ?? []).flatMap((child) => (child.tagName === name ? [child] : findAll(child, name)));
const set = (node, properties) => Object.assign((node.properties ??= {}), properties);

/** Once a table is drawn as blocks, browsers forget that it is one. The roles say it again. */
function addRoles(table) {
  set(table, { role: 'table' });
  for (const name of ['thead', 'tbody']) for (const group of findAll(table, name)) set(group, { role: 'rowgroup' });
  for (const row of findAll(table, 'tr')) set(row, { role: 'row' });
  for (const cell of findAll(table, 'th')) set(cell, { role: 'columnheader' });
  for (const cell of findAll(table, 'td')) set(cell, { role: 'cell' });
}

function prepareTable(table) {
  const names = findAll(table, 'th').map((cell) => getText(cell).trim());
  const classes = [table.properties?.className ?? []].flat();
  const isWide = classes.some((name) => NUMBERS.test(name)) && names.length > MOST_NUMBERS;
  if (names.length < FEWEST_COLUMNS || isWide) return;
  set(table, { className: [...classes, 'docs-stacked-table'] });
  addRoles(table);
  for (const row of findAll(table, 'tbody').flatMap((body) => findAll(body, 'tr'))) {
    findAll(row, 'td').forEach((cell, index) => index && set(cell, { 'data-label': names[index] }));
  }
}

/** Longer names in code would make a column very wide. */
const LONGEST_NAME = 20;

/** `React.MouseEventHandler` can go on in the next line after the period, or before a capital letter. */
const splitName = (name) => (name.length > LONGEST_NAME ? name.split(/(?<=[.<(|,])(?=.)|(?<=[a-z])(?=[A-Z])/) : [name]);

function markBreaks(code) {
  code.children = code.children.flatMap((child) => {
    if (child.type !== 'text') return child;
    const parts = child.value.split(/(\s+)/).flatMap(splitName);
    /* A space is a good place already. */
    const pieces = parts.reduce((list, part) => {
      if (list.length && !/\s$/.test(list.at(-1)) && !/^\s/.test(part)) return [...list, part];
      return [...list.slice(0, -1), (list.at(-1) ?? '') + part];
    }, []);
    return pieces.flatMap((value, index) => [
      ...(index ? [{ type: 'element', tagName: 'wbr', properties: {}, children: [] }] : []),
      { type: 'text', value },
    ]);
  });
}

/** The rehype plugin. */
function tables() {
  return (tree) => {
    const visit = (node) => {
      if (node.tagName === 'table') {
        findAll(node, 'code').forEach(markBreaks);
        prepareTable(node);
      }
      else node.children?.forEach(visit);
    };
    visit(tree);
  };
}

export { prepareTable, tables };
