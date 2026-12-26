/** The colors of code examples, from our tokens. They are all easy to read on the gray box. */
export const codeColors = {
  plain: { color: 'var(--color-text-default)', backgroundColor: 'var(--color-background-subtle)' },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'], style: { color: 'var(--color-text-subtle)' } },
    { types: ['string', 'attr-value', 'char', 'inserted'], style: { color: 'var(--color-text-success)' } },
    { types: ['keyword', 'boolean', 'number', 'constant', 'builtin'], style: { color: 'var(--color-text-info)' } },
    { types: ['tag', 'selector', 'class-name', 'deleted'], style: { color: 'var(--color-text-danger)' } },
  ],
};
