/**
 * Reads the text of an .mdx page without running it: which headings it has, in which tab,
 * and which words come under each one.
 */

/** The same address that Docusaurus gives a heading. */
function createSlugger() {
  const used = new Map();
  return (text) => {
    const slug = text
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
      .replaceAll(' ', '-');
    let unique = slug;
    while (used.has(unique)) {
      used.set(slug, used.get(slug) + 1);
      unique = `${slug}-${used.get(slug)}`;
    }
    used.set(unique, 0);
    return unique;
  };
}

/** Text without code, tags and Markdown signs. */
function toPlainText(text) {
  let plain = text.replace(/`([^`]*)`/g, (_, code) => code.replace(/[<>{}]/g, ' '));
  /* What is between braces is code. The innermost pairs go first. */
  for (let before = ''; before !== plain; ) {
    before = plain;
    plain = plain.replace(/\{[^{}]*\}/g, ' ');
  }
  return plain
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/<\/?>/g, ' ')
    .replace(/[*|]/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const countBrackets = (line) =>
  (line.match(/[([{]/g)?.length ?? 0) - (line.match(/[)\]}]/g)?.length ?? 0);

/**
 * The parts of a page. The first has no heading: it is what comes before the first one.
 * `tab` is the value of the tab a part is in.
 */
function readSections(content) {
  const slug = createSlugger();
  const sections = [{ level: 1, lines: [] }];
  let tab;
  let fence = '';
  let codeDepth = 0;

  for (const line of content.split('\n')) {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (mark && (!fence || mark.startsWith(fence))) {
      fence = fence ? '' : mark;
      continue;
    }
    if (fence) continue;
    /* Imports, and the examples a page defines at the top. They end with their last bracket. */
    if (/^(#{1,6}\s|<PageHeader|<Tabs)/.test(line)) codeDepth = 0;
    if (codeDepth > 0 || /^(import|export)\s/.test(line)) {
      codeDepth += countBrackets(line);
      continue;
    }
    const opened = line.match(/<TabItem[^>]*\bvalue="([^"]+)"/)?.[1];
    if (opened) tab = opened;
    if (line.includes('</TabItem>')) tab = undefined;

    const heading = line.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (!heading) {
      sections.at(-1).lines.push(line);
      continue;
    }
    const own = heading[2].match(/\s*\{#([\w-]+)\}$/);
    const title = toPlainText(own ? heading[2].slice(0, own.index) : heading[2]);
    sections.push({ level: heading[1].length, title, id: own?.[1] ?? slug(title), tab, lines: [] });
  }
  return sections.map(({ lines, ...section }) => ({ ...section, text: toPlainText(lines.join('\n')) }));
}

/** { use: ['pick-a-button'], build: [] }. Empty for a page without tabs. */
function getTabHeadings(content) {
  const headings = {};
  for (const [, tab] of content.matchAll(/^\s*<TabItem[^>]*\bvalue="([^"]+)"/gm)) headings[tab] = [];
  for (const { id, tab } of readSections(content)) if (id && tab) (headings[tab] ??= []).push(id);
  return headings;
}

export { getTabHeadings, readSections, toPlainText };
