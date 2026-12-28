import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Button } from '../Button';
import { List, ListHeading, ListItem, ListItemLabel } from './List';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['List/List.css']);

describe('List styles', () => {
  it('shows hover and pressed layers only on rows you can press', () => {
    render(
      <List>
        <ListItem onClick={() => undefined}>Open</ListItem>
        <ListItem>Plain</ListItem>
      </List>
    );
    const [open, plain] = screen.getAllByRole('listitem');
    expect(resolveStyle(open, 'background-color', ['hover'])).toBe('var(--color-background-hover)');
    expect(resolveStyle(open, 'background-color', ['hover', 'active'])).toBe('var(--color-background-active)');
    expect(resolveStyle(plain, 'background-color', ['hover'])).toBe('');
  });

  it('has no background of its own, so it fits on a sheet, a card and the page', () => {
    const { container } = render(
      <List>
        <ListHeading heading="Today" />
        <ListItem onClick={() => undefined}>Open</ListItem>
        <ListItem>Plain</ListItem>
      </List>
    );
    for (const element of container.querySelectorAll('ul, li')) {
      expect(resolveStyle(element, 'background-color')).toBe('');
    }
  });

  it('has a real outline as its focus ring, so high contrast mode shows it', () => {
    render(<List><ListItem onClick={() => undefined}>Row</ListItem></List>);
    const action = screen.getByRole('button');
    const resolve = createStyleResolver(['List/List.css']);
    expect(resolve(action, 'outline', ['focus-visible'])).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolve(action, 'box-shadow', ['focus-visible'])).toBe('');
  });

  it('starts the text of every row at the same place, after an icon, a checkbox or a placeholder', () => {
    const { container } = render(
      <List>
        <ListItem artwork={<svg />}>Icon</ListItem>
        <ListItem control={<input type="checkbox" />} controlPlacement="start">Choice</ListItem>
        <ListItem artwork={<svg />} isLoading>{null}</ListItem>
        <ListItem>Plain</ListItem>
      </List>
    );
    const starts = [...container.querySelectorAll<HTMLElement>('.superui-list-item__body')].map((body) => resolveStyle(body, 'margin-inline-start'));
    expect(starts.map((start) => start.replace('0px', '0'))).toEqual(['0', '0', '0', 'var(--list-padding-x)']);
    const width = 'var(--list-picture-width)';
    const find = (part: string) => container.querySelector(`.superui-list-item__${part}`) as HTMLElement;
    expect(resolveStyle(find('artwork'), 'min-inline-size')).toBe(width);
    expect(resolveStyle(find('control'), 'inline-size')).toBe(width);
    expect(resolveStyle(find('artwork-placeholder'), 'margin-inline')).toBe(`calc((${width} - var(--size-media-small)) / 2)`);
  });

  it('draws the line of a row up to its edge, also under what is at the end', () => {
    const { container } = render(
      <List>
        {['first', 'last'].map((key) => (
          <ListItem key={key} endEnhancer="2 days" control={<input type="checkbox" />}>Order</ListItem>
        ))}
      </List>
    );
    const [first, last] = [...container.querySelectorAll('.superui-list-item')].map((row) => [...row.children] as HTMLElement[]);
    expect(first).toHaveLength(2);
    const line = 'var(--border-width-default) solid var(--list-divider)';
    for (const part of first) {
      expect(resolveStyle(part, 'border-block-end')).toBe(line);
      expect(resolveStyle(part, 'align-self')).toBe('stretch');
      /* Space outside would leave a gap in the line. */
      expect(resolveStyle(part, 'margin-inline-end')).toBe('');
    }
    for (const part of last) expect(resolveStyle(part, 'border-block-end')).toBe('none');
  });

  it('moves what is at the end below the text before it squeezes it', () => {
    const { container } = render(<List><ListItem endEnhancer={<button type="button">Reserve</button>}>Meeting room</ListItem></List>);
    const find = (part: string) => container.querySelector(`.superui-list-item__${part}`) as HTMLElement;
    expect(find('body')).toContainElement(find('end-enhancer'));
    expect(resolveStyle(find('body'), 'flex-wrap')).toBe('wrap');
    expect(resolveStyle(find('content'), 'flex')).toBe('1 1 min(var(--list-text-width-min), 50%)');
    /* The space off the content is back around both, so a row on one line keeps its height. */
    expect(resolveStyle(find('content'), 'margin-block')).toBe(`calc(-1 * ${resolveStyle(find('body'), 'padding-block')})`);
  });

  it('keeps something short beside the text in a narrow row', () => {
    const { container } = render(<List><ListItem endEnhancer="−€3.20">Coffee</ListItem></List>);
    /* What is at the end goes below only when it takes more than half of the row. */
    expect(resolveStyle(container.querySelector('.superui-list-item__content') as HTMLElement, 'flex')).toContain('50%');
  });

  it.each([
    { buttons: 'two with words', shapes: ['default', 'default'], basis: 'var(--list-text-width-min-actions)' },
    { buttons: 'two with an icon', shapes: ['circle', 'circle'], basis: '' },
    { buttons: 'one with words', shapes: ['default'], basis: '' },
  ] as const)('moves the buttons down sooner only when words need the room ($buttons)', ({ shapes, basis }) => {
    const { container } = render(
      <List>
        <ListItem endEnhancer={<>{shapes.map((shape, index) => <Button key={index} shape={shape}>{`Answer ${index}`}</Button>)}</>}>
          Ada Reed
        </ListItem>
      </List>
    );
    const content = container.querySelector('.superui-list-item__content') as HTMLElement;
    expect(resolveStyle(content, 'flex-basis')).toBe(basis);
  });

  it('keeps an icon at the top of a tall row, at the place it has in a row with two lines', () => {
    const { container } = render(
      <List>
        <ListItem artwork={<svg />}>Icon</ListItem>
        <ListItem control={<input type="checkbox" />} controlPlacement="start" sublist>Choice</ListItem>
      </List>
    );
    const [artwork, control] = ['artwork', 'control'].map((part) => container.querySelector(`.superui-list-item__${part}`) as HTMLElement);
    for (const part of [artwork, control]) {
      expect(resolveStyle(part, 'align-self')).toBe('stretch');
      expect(resolveStyle(part, 'align-items')).toBe('center');
    }
    expect(resolveStyle(artwork, 'max-block-size')).toBe('calc(var(--list-row-height) + var(--spacing-component-medium))');
    expect(resolveStyle(control, 'max-block-size')).toBe('calc(var(--list-row-height-compact) + var(--spacing-component-small))');
  });

  it('has lower rows for a sublist, whatever its label says', () => {
    const { container } = render(
      <List>
        <ListItem><ListItemLabel description="Paper">Gift wrap</ListItemLabel></ListItem>
        <ListItem sublist><ListItemLabel description="Paper">Gift wrap</ListItemLabel></ListItem>
      </List>
    );
    const [row, lowRow] = screen.getAllByRole('listitem');
    expect([row, lowRow].map((r) => resolveStyle(r, 'min-height'))).toEqual(['var(--list-row-height)', 'var(--list-row-height-compact)']);
    const labels = [...container.querySelectorAll<HTMLElement>('.superui-list-item-label')];
    expect(labels.map((label) => resolveStyle(label, 'padding-block'))).toEqual(['var(--list-padding-y)', 'var(--spacing-component-small)']);
  });

  it('sizes an icon by artworkSize, and leaves it alone without', () => {
    const { container } = render(
      <List>
        {([undefined, 'small', 'medium', 'large'] as const).map((size) => (
          <ListItem key={String(size)} artwork={<svg width="20" />} artworkSize={size}>Order</ListItem>
        ))}
      </List>
    );
    const sizes = [...container.querySelectorAll('svg')].map((svg) => resolveStyle(svg as unknown as HTMLElement, 'inline-size'));
    expect(sizes).toEqual(['', 'var(--size-icon-small)', 'var(--size-icon-large)', 'var(--size-media-small)']);
  });

  it('gives the heading only the room that is left, so the end is not cut', () => {
    const { container } = render(<List><ListHeading heading="Orders" endEnhancer="12 orders" /></List>);
    const start = container.querySelector<HTMLElement>('.superui-list-heading__start') as HTMLElement;
    expect(resolveStyle(start, 'flex-basis')).toBe('0px');
    /* A cut end would also cut the focus ring of a button in it. */
    expect(resolveStyle(container.querySelector('.superui-list-heading__end') as HTMLElement, 'overflow')).toBe('');
    expect(resolveStyle(start, 'width')).toBe('');
  });
});

describe('ListItem with a number or a bullet', () => {
  const mark = (variant: 'number' | 'bullet' | 'none', isLoading = false) => {
    const { container } = render(<List variant={variant}><ListItem isLoading={isLoading}>Report</ListItem></List>);
    return resolveStyle(container.querySelector('li') as Element, 'content', [], '::before');
  };

  it('shows it', () => {
    expect(mark('number')).toContain('counter(list-item)');
    expect(mark('bullet')).toContain('•');
  });

  it('shows none in a plain list, and none while it loads', () => {
    expect(mark('none')).toBe('');
    expect(mark('number', true)).toBe('');
  });
});
