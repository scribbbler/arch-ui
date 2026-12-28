import React from 'react';
import CodeInline from '@theme/CodeInline';
import MDXComponents from '@theme-original/MDXComponents';
import ColorSample from '@site/src/components/ColorSample';
import PageTable from '@site/src/components/PageTable';
import TokenSample from '@site/src/components/TokenSample';
import { isNameInCode } from '@site/src/components/isNameInCode';

/** Docusaurus draws code with anything but text in it as a block. A long name has only marks where it may break. */
function PageCode(props: React.ComponentPropsWithoutRef<'code'>): React.ReactElement {
  const Code = isNameInCode(props.children) ? CodeInline : MDXComponents.code;
  return <Code {...props} />;
}

/** What the Markdown in a page becomes. Tables get a box they can scroll in. */
export default { ...MDXComponents, code: PageCode, table: PageTable, ColorSample, TokenSample };
