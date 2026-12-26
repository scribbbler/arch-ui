import MDXComponents from '@theme-original/MDXComponents';
import ColorSample from '@site/src/components/ColorSample';
import PageTable from '@site/src/components/PageTable';

/** What the Markdown in a page becomes. Tables get a box they can scroll in. */
export default { ...MDXComponents, table: PageTable, ColorSample };
