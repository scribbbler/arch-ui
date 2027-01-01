import ts from 'typescript';

/* Finds English words in a component that a translator can't reach. */

/** What people read or hear. */
const SEEN = /^(aria-(label|roledescription|valuetext|description|placeholder|braillelabel)|placeholder|title|alt|label)$/;

/** Names of values that hold words. */
const WORD_NAME = /(label|placeholder|title|text|message|words?)$/i;

/** The names of keys, and of sites for `rel`. */
const NOT_WORDS = /^(Alt\+\w+|Escape|Home|End|Tab|Enter|Backspace|Delete|Arrow\w+|noopener|noreferrer| )+$/;

/** For developers, or a name in code. */
const NOT_SEEN_CALL = /^(console\.\w+|warn\w*|useOwnColorCheck|\w+\.(querySelector(All)?|closest|matches|setProperty|getPropertyValue))$/;

const looksLikeWords = (text: string) => /^[A-Z][a-z]+\b/.test(text) || /(^|\s)[a-z]{2,} [a-z]{2,}(\s|$)/.test(text);

/** CSS, ids and drawings. */
const isCode = (text: string) => /superui-|var\(--|^\(|thead|span-|[a-z]:|--/.test(text);

export function findBuiltInWords(name: string, source: string): string[] {
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];

  const visit = (node: ts.Node, isSeen: boolean) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeNode(node)) return;
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isThrowStatement(node)) return;
    if (ts.isCallExpression(node) && NOT_SEEN_CALL.test(node.expression.getText())) return;
    if (ts.isBinaryExpression(node) && /\.displayName$/.test(node.left.getText())) return;
    /* `a === 'text'` asks something, and `item['text']` is a name. */
    if (ts.isBinaryExpression(node) && /^[!=]==?$/.test(node.operatorToken.getText())) return;
    if (ts.isElementAccessExpression(node)) return visit(node.expression, isSeen);
    if (ts.isJsxAttribute(node)) {
      const attribute = node.name.getText();
      if (/class(name)?$|^d$|^rel$/i.test(attribute)) return;
      if (node.initializer) visit(node.initializer, SEEN.test(attribute));
      return;
    }

    let text: string | undefined;
    if (ts.isJsxText(node)) text = /[A-Za-z]/.test(node.text) ? node.text.trim() : undefined;
    else if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) {
      const words = ts.isTemplateExpression(node)
        ? [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join('0')
        : node.text;
      const holder = node.parent;
      const isNamed =
        (ts.isBindingElement(holder) || ts.isVariableDeclaration(holder) || ts.isPropertyAssignment(holder)) &&
        holder.initializer === node &&
        WORD_NAME.test(holder.name.getText());
      const isWords = isSeen || isNamed ? /[A-Za-z]{2}/.test(words) : looksLikeWords(words);
      if (isWords && !NOT_WORDS.test(words) && !isCode(words)) text = words;
    }
    if (text) found.push(`${name}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1} ${text}`);

    /* What is chosen inside an attribute is seen too. What goes to a function isn't. */
    ts.forEachChild(node, (child) => visit(child, isSeen && !ts.isCallExpression(node)));
  };
  visit(file, false);
  return found;
}
