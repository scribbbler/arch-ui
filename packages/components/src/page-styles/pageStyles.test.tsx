import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as Ui from '..';
import { createStyleResolver, listSources, readSource } from '../test-utils/cascade';

/* See decisions/0059-keep-page-styles-out-of-components.md. */

const no = () => undefined;
const link = { href: '#', children: 'A' };
const item = { id: 'a', label: 'A', title: 'A', content: 'B' };

/** Each is drawn with the styles of its own folders, and those of a page that come last. */
const cases: Record<string, [React.ReactElement, ...folders: string[]]> = {
  MessageCard: [<Ui.MessageCard heading="A" paragraph="B" href="#" />],
  Accordion: [<Ui.Accordion items={[item]} />],
  Heading: [<Ui.Heading level={3}>A</Ui.Heading>],
  Paragraph: [<Ui.Paragraph>A</Ui.Paragraph>],
  Display: [<Ui.Display>A</Ui.Display>],
  Link: [<Ui.Link {...link} />],
  List: [<Ui.List><Ui.ListItem>A</Ui.ListItem></Ui.List>],
  Breadcrumbs: [<Ui.Breadcrumbs items={[{ label: 'A', href: '#' }, { label: 'B' }]} />],
  Tile: [<Ui.Tile label="A" href="#" />],
  Card: [<Ui.Card clickable {...link} />],
  SkipNav: [<Ui.SkipNav targetId="main" />],
  AiSource: [<Ui.AiSource number={1} title="A" href="#" />],
  AppNavBar: [<Ui.AppNavBar title="A" items={[{ label: 'A', href: '#' }]} />],
  BottomNavigation: [<Ui.BottomNavigation items={[{ key: 'a', label: 'A', href: '#', icon: 'A' }]} />],
  SideNavigation: [<Ui.SideNavigation items={[{ itemId: 'a', title: 'A', href: '#' }]} />],
  Menu: [<Ui.Menu items={[{ label: 'A', href: '#' }, { label: 'B', href: '#', disabled: true }, { label: 'C' }]} />],
  Pagination: [<Ui.Pagination totalPages={3} currentPage={1} onChange={no} />],
  ProgressSteps: [<Ui.ProgressSteps steps={[item]} currentStep={0} />],
  TreeView: [<Ui.TreeView items={[item]} />],
  SystemBanner: [<Ui.SystemBanner href="#">A</Ui.SystemBanner>],
  Button: [<Ui.Button as="a" href="#" kind="primary">A</Ui.Button>],
};

const TEXT = 'h1, h2, h3, h4, h5, h6, p, ul, ol, li, dl, dt, dd, figure, a';
const PROPERTIES = { color: 'red', 'font-family': 'cursive', 'font-size': '1%', 'font-weight': '1', 'line-height': '1', 'margin-top': '1%', 'margin-left': '1%', 'padding-top': '1%', 'list-style': 'square', 'text-decoration': 'blink' };

const queries = Object.fromEntries(
  listSources()
    .filter((path) => path.endsWith('.css'))
    .flatMap((path) => [...readSource(path).matchAll(/@(?:media|container|supports)\s+([^{]+?)\s*\{/g)])
    .map(([, query]) => [query, query === '(hover: hover)'])
);

describe('Styles of a page', () => {
  it.each(Object.entries(cases))('do not change the text of %s', (name, [element, ...folders]) => {
    const { container } = render(<article>{element}</article>);
    const files = [name, ...folders].map((folder) => `${folder}/${folder}.css`);
    const getStyle = createStyleResolver([...files, 'page-styles/pageStyles.css', 'test-utils/page.css'], { queries });
    const ours = [...container.querySelectorAll(TEXT)].filter((node) => /superui-/.test(node.className));
    expect(ours.length).toBeGreaterThan(0);
    const changed = ours.flatMap((node) =>
      Object.entries(PROPERTIES).flatMap(([property, theirs]) =>
        (node.tagName === 'A' ? ([[], ['hover']] as const) : ([[]] as const))
          .filter((states) => getStyle(node, property, states) === theirs)
          .map((states) => `${node.className} ${property} ${states}`)
      )
    );
    expect(changed).toEqual([]);
  });

  it('are kept out of every component with such an element', () => {
    const hasText = /<(h[1-6]|p|ul|ol|li|dl|dt|dd|figure|figcaption|a)[\s>]|<Heading className|'(h[1-6]|p|a)'/;
    const files = listSources().filter((path) => /^[A-Z].*\.tsx$/.test(path));
    const open = files.filter((path) => {
      const code = readSource(path).replace(/\/\*[^]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      return hasText.test(code) && !code.includes("'../page-styles/pageStyles.css'");
    });
    expect(open).toEqual([]);
  });
});
