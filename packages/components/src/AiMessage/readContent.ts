/** Elements that start on a line of their own. Without a break, their words would run together. */
const BLOCK = /^(address|article|aside|blockquote|br|dd|div|dl|dt|figcaption|figure|h[1-6]|hr|li|ol|p|pre|section|table|td|th|tr|ul)$/;

/** Not part of what the answer says: hidden parts, and the chips that name a source. */
const SKIPPED = '[aria-hidden="true"], [hidden], .superui-ai-source, script, style';

/** Reads the words of an answer the way a person would, with a pause after each block. */
export function readContent(node: Node): string {
  const pieces: string[] = [];
  const visit = (current: Node) => {
    if (current.nodeType === 3) {
      pieces.push(current.textContent ?? '');
      return;
    }
    if (current.nodeType !== 1 || (current as Element).matches(SKIPPED)) return;
    const isBlock = BLOCK.test((current as Element).localName);
    if (isBlock) pieces.push('\n');
    current.childNodes.forEach(visit);
    if (isBlock) pieces.push('\n');
  };
  node.childNodes.forEach(visit);
  return pieces
    .join('')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((line, index, lines) => (index < lines.length - 1 && !/[.!?:;,…。！？、]$/.test(line) ? `${line}.` : line))
    .join(' ');
}
