import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { readSource } from '../test-utils/cascade';
import { Box, FlexGrid, FlexGridItem, Grid, GridItem, Inline, Stack } from '..';

const s = 'spacing-8';
const bySize = { base: s, medium: 'spacing-16' };

/* Every prop that becomes a custom property. */
const PARTS: [string, string, string, React.ReactElement, number][] = [
  ['Box', 'Box/Box.css', '.superui-box', <Box padding={s} paddingX={s} paddingY={bySize} margin={s} marginX={s} marginY={s} background="a" border="b" radius="c" shadow="d" />, 11],
  ['Stack', 'Stack/Stack.css', '.superui-stack', <Stack gap={bySize} align="center" justify="end" direction="row" />, 4],
  ['Inline', 'Inline/Inline.css', '.superui-inline', <Inline gap={bySize} align="end" justify="end" wrap={false} />, 4],
  ['Grid', 'Grid/Grid.css', '.superui-grid', <Grid columns={3} gap={bySize} rowGap={s} colGap={s} />, 5],
  ['GridItem', 'Grid/Grid.css', '.superui-grid-item', <GridItem span={{ base: 'full', medium: 2 }} skip={1} hide order={2} />, 5],
  ['FlexGrid', 'FlexGrid/FlexGrid.css', '.superui-flex-grid:not(.superui-flex-grid--even > *)', <FlexGrid columns={2} gap={bySize} />, 2],
];

describe('layout parts in each other', () => {
  it.each(PARTS)('%s starts again from its defaults', (_name, file, selector, ui, count) => {
    const css = readSource(file);
    const start = css.indexOf(`:where(${selector}) {`);
    expect(start).toBeGreaterThan(-1);
    const rule = css.slice(start, css.indexOf('}', start));
    const names = Array.from((render(ui).container.firstElementChild as HTMLElement).style).filter((name) => name.startsWith('--'));
    expect(names).toHaveLength(count);
    for (const name of names) expect(rule).toContain(`  ${name}: initial;`);
  });

  /* Its span is always set, so it can't be taken over. */
  it('FlexGridItem always has a span of its own', () => {
    const item = render(<FlexGridItem />).container.firstElementChild as HTMLElement;
    expect(item.style.getPropertyValue('--superui-flex-grid-item-span')).toBe('12');
  });
});
