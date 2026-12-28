import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { Box } from '../Box';
import { Button } from '../Button';
import { Code } from '../Code';
import { Divider } from '../Divider';
import { Link } from '../Link';
import { Label } from '../Label';
import { List, ListHeading, ListItem, ListItemLabel } from '../List';
import { Paragraph } from '../Paragraph';
import { ProgressBar } from '../ProgressBar';
import { Card, CardBody, CardFeed, CardFooter, CardHeader, CardMedia } from './index';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Card/Card.css']);
const cardPadding = 'var(--superui-card-padding, var(--card-padding))';

describe('Card styles', () => {
  it('uses the padding prop in the header, body, and footer', () => {
    render(
      <Card padding="spacing-24">
        <CardHeader>Header</CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    const body = screen.getByText('Body');
    expect(body.parentElement?.style.getPropertyValue('--superui-card-padding')).toBe(
      'var(--spacing-24)'
    );
    expect(resolveStyle(body, 'padding')).toContain(cardPadding);
    expect(resolveStyle(body.parentElement as HTMLElement, '--superui-card-inline').replace(',', ', ')).toBe(cardPadding);
    expect(resolveStyle(screen.getByText('Header'), 'padding-inline')).toBe('var(--superui-card-inline)');
    expect(resolveStyle(screen.getByText('Footer'), 'padding')).toBe(cardPadding);
  });

  it('keeps room for the focus ring of a field, even without padding', () => {
    render(<Card padding="spacing-0"><CardBody>Body</CardBody></Card>);
    const body = screen.getByText('Body');
    expect(resolveStyle(body, 'padding')).toContain('var(--superui-card-ring-room)');
    expect(resolveStyle(body, '--superui-card-ring-room')).toContain('var(--border-width-focus) + var(--spacing-focus-offset)');
  });

  it('has hover and pressed layers that people with their own colors can see', () => {
    render(<><Card>Plain</Card><Card colors={{ background: '#7a2e1d', text: '#ffffff' }}>Own</Card></>);
    expect(resolveStyle(screen.getByText('Plain'), '--superui-card-layer-hover')).toBe('var(--card-layer-hover)');
    expect(resolveStyle(screen.getByText('Plain'), '--superui-card-layer-active')).toBe('var(--card-layer-active)');
    expect(resolveStyle(screen.getByText('Own'), '--superui-card-layer-hover')).toContain('var(--superui-own-text)');
  });

  it('lets people scroll to content that is wider than the card', () => {
    render(<Card><CardBody>Body</CardBody></Card>);
    expect(resolveStyle(screen.getByText('Body'), 'overflow-x')).toBe('auto');
  });

  it('keeps a title, its text and the buttons together, without a line', () => {
    render(
      <Card>
        <CardHeader>Header</CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    expect(resolveStyle(screen.getByText('Body'), 'padding-block-start')).toContain('var(--spacing-component-xsmall)');
    expect(resolveStyle(screen.getByText('Footer'), 'padding-block-start')).toMatch(/^0(px)?$/);
    expect(resolveStyle(screen.getByText('Footer'), 'border-block-start')).toBe('');
  });

  it('keeps the space above a footer that has no text above it', () => {
    render(<Card><CardFooter>Footer</CardFooter></Card>);
    expect(resolveStyle(screen.getByText('Footer'), 'padding-block-start')).toBe('');
  });

  it('keeps the space below a picture of your own that goes from edge to edge', () => {
    const { rerender } = render(<Card><CardMedia><svg /></CardMedia><CardHeader>Header</CardHeader></Card>);
    const getSpace = () => resolveStyle(screen.getByText('Header'), 'padding-block-start');
    expect(getSpace()).toBe('');
    rerender(<Card><CardMedia size="small"><div /></CardMedia><CardHeader>Header</CardHeader></Card>);
    expect(getSpace()).toBe('');
    rerender(<Card><CardMedia><div /></CardMedia><CardHeader>Header</CardHeader></Card>);
    expect(getSpace()).toMatch(/^0(px)?$/);
  });

  it('keeps the space above a title beside a picture with space around it', () => {
    render(
      <>
        <Card><CardMedia src="/a.jpg" alt="" placement="start" isInset /><CardHeader>Start</CardHeader></Card>
        <Card><CardMedia src="/a.jpg" alt="" placement="end" isInset /><CardHeader>End</CardHeader></Card>
        <Card><CardMedia src="/a.jpg" alt="" isInset /><CardHeader>Top</CardHeader></Card>
      </>
    );
    const getSpace = (text: string) => resolveStyle(screen.getByText(text), 'padding-block-start');
    expect(getSpace('Start')).toBe('');
    expect(getSpace('End')).toBe('');
    expect(getSpace('Top')).toMatch(/^0(px)?$/);
  });

  it('hides a footer whose children turn out to show nothing', () => {
    const Nothing = () => null;
    const { container } = render(<Card><CardHeader>Header</CardHeader><CardFooter align="full"><Nothing /></CardFooter></Card>);
    expect(resolveStyle(container.querySelector('.superui-card__footer') as Element, 'display')).toBe('none');
    expect(resolveStyle(screen.getByText('Header'), 'padding-block-end')).toContain('--card-padding');
  });

  it('cuts a long title in a button too', () => {
    const { rerender } = render(<Card clickable onClick={() => {}}><CardHeader heading="Long" /></Card>);
    /* A browser counts the lines only in the element that has the words. */
    expect(resolveStyle(screen.getByText('Long'), '-webkit-line-clamp')).toBe('var(--superui-card-lines)');
    expect(screen.getByText('Long').closest('button')).toHaveClass('superui-card__press');
    rerender(<Card clickable onClick={() => {}}><CardHeader heading="Long" maxLines={{ heading: false }} /></Card>);
    expect(resolveStyle(screen.getByText('Long'), '-webkit-line-clamp')).toBe('');
  });
});

const colors = { background: '#0b1f4d', text: '#ffffff' };
const own = 'var(--superui-own-text)';
const getCard = (text: string) => screen.getByText(text).closest('.superui-card') as HTMLElement;

describe('Card in a feed', () => {
  const files = ['own-colors/ownColors.css', 'Card/Card.css'];
  const onPhone = createStyleResolver(files, { queries: { '(width >= 600px)': false, '(width < 600px)': true } });
  const inGrid = createStyleResolver(files, { queries: { '(width >= 600px)': true, '(width < 600px)': false } });
  const feed = (
    <CardFeed label="Week">
      <Card><CardHeader heading="Plain" /></Card>
      <Card colors={colors}><CardHeader heading="Own" /></Card>
      <Card backgroundImage="/a.jpg"><CardHeader heading="Picture" /></Card>
      <Card><CardMedia src="/a.jpg" alt="" placement="start" /><CardHeader heading="Beside" /></Card>
    </CardFeed>
  );

  it('has no box, unless it has its own colors or a picture behind it', () => {
    render(feed);
    for (const resolve of [onPhone, inGrid]) {
      expect(resolve(getCard('Plain'), 'background-color')).toBe('transparent');
      expect(resolve(getCard('Own'), 'background-color')).toBe('var(--superui-own-background)');
      expect(resolve(getCard('Picture'), 'background-color')).toBe('var(--color-background-inverse)');
    }
  });

  it('has its own colors from edge to edge on a phone, and a card with round corners in the grid', () => {
    render(feed);
    for (const name of ['Own', 'Picture']) {
      expect(onPhone(getCard(name), 'border-radius')).toMatch(/^0(px)?$/);
      expect(inGrid(getCard(name), 'border-radius')).toBe('var(--card-radius)');
      expect(inGrid(getCard(name), '--superui-card-inline')).toContain('--card-padding');
      expect(inGrid(getCard(name), 'overflow')).toBe('hidden');
    }
    expect(inGrid(screen.getByText('Own').closest('.superui-card__header') as Element, 'padding-block-start')).toBe('');
    expect(inGrid(getCard('Plain'), '--superui-card-inline')).toMatch(/^0(px)?$/);
  });

  it('keeps space between the words and a picture beside them', () => {
    render(feed);
    expect(inGrid(getCard('Beside'), 'column-gap')).toContain('--card-padding');
    expect(inGrid(getCard('Plain'), 'column-gap')).toBe('');
  });
});

describe('Card with its own colors', () => {
  /* The color around the word. Without a color of its own, a row has that of the card. */
  const words = 'var(--superui-card-words)';
  const resolve = createStyleResolver(['Button/Button.css', 'Link/Link.css', 'List/List.css', 'Card/Card.css']);
  const button = (name: string) => screen.getByRole('button', { name });

  it('gives them to its parts, and to what lies directly in them', () => {
    render(
      <Card colors={colors}>
        <CardHeader eyebrow="Small line" heading="Heading" amount="$40" paragraph={<Link href="#x">Terms</Link>} onClose={() => {}} />
        <CardBody hasPadding={false}><List aria-label="Costs"><ListItem endEnhancer="$12">Rent</ListItem></List></CardBody>
        <CardBody><Paragraph>Text <Link href="#y">Link</Link></Paragraph><Divider /><ProgressBar value={40} aria-label="Books read" /></CardBody>
        <CardFooter><Button>Pay</Button><Button kind="tertiary">Skip</Button><Button accent="blue">Blue</Button></CardFooter>
      </Card>
    );
    expect(resolve(screen.getByText('Small line').parentElement as Element, 'color')).toBe('inherit');
    expect(resolve(screen.getByText('$40'), 'color')).toBe('');
    for (const name of ['Close', 'Skip']) {
      expect(resolve(button(name), '--color-action-ghost-text')).toBe(words);
      expect(resolve(button(name), '--color-background-hover')).toContain('currentcolor');
      expect(resolve(button(name), '--color-border-focus')).toBe(own);
    }
    expect(resolve(button('Pay'), '--color-action-primary')).toBe(own);
    expect(resolve(button('Pay'), '--color-action-primary-text')).toBe('var(--superui-own-background)');
    expect(resolve(button('Blue'), '--color-action-primary')).toBe('');
    for (const name of ['Terms', 'Link']) {
      expect(resolve(screen.getByRole('link', { name }), '--link-color')).toBe(words);
      expect(resolve(screen.getByRole('link', { name }), '--color-border-focus')).toBe(words);
    }
    expect(resolve(screen.getByRole('list'), 'color')).toBe(own);
    expect(resolve(screen.getByText('$12'), 'color')).toBe('inherit');
    expect(resolve(screen.getByText('Text'), '--color-text-default')).toBe(words);
    expect(resolve(screen.getByRole('separator'), '--divider-color')).toContain(own);
    expect(resolve(screen.getByRole('progressbar').closest('.superui-progressbar') ?? screen.getByRole('progressbar'), '--progress-bar-fill')).toBe(own);
  });

  it('gives them to the texts and links in a row, a header, media and bold words', () => {
    render(
      <Card colors={colors}>
        <CardHeader heading="Heading">
          <List><ListItem>In the header</ListItem></List>
          <ProgressBar value={40} showLabel aria-label="Books read" />
        </CardHeader>
        <CardMedia><Paragraph>In the media</Paragraph></CardMedia>
        <CardBody>
          <List>
            <ListItem endEnhancer={<Link href="#a">End</Link>}><Paragraph>Text in a row <strong>bold <Link href="#b">Bold link</Link></strong></Paragraph></ListItem>
            <ListItem endEnhancer={<Paragraph>Text at the end</Paragraph>}><ListItemLabel description={<Link href="#c">By Ada</Link>}><Label>Name</Label></ListItemLabel></ListItem>
            <ListItem disabled><Link href="#d">Off</Link></ListItem>
          </List>
        </CardBody>
      </Card>
    );
    for (const name of ['End', 'Bold link', 'By Ada', 'Off']) {
      expect(resolve(screen.getByRole('link', { name }), '--link-color')).toBe(words);
    }
    for (const text of ['In the media', 'Text in a row', 'Text at the end', 'Name']) {
      expect(resolve(screen.getByText(text), '--color-text-default')).toBe(words);
    }
    const headerList = screen.getByText('In the header').closest('.superui-list') as Element;
    expect(resolve(headerList, 'color')).toBe(own);
    expect(resolve(screen.getByRole('progressbar').closest('.superui-progressbar') ?? screen.getByRole('progressbar'), '--progress-bar-fill')).toBe(own);
    /* The words of a disabled row are paler than the others, and never the gray of the theme. */
    const disabled = screen.getByText('Off').closest('li') as Element;
    expect(resolve(disabled, '--color-text-disabled')).toContain(own);
    expect(resolve(disabled, 'color')).toBe('var(--color-text-disabled)');
    expect(resolve(disabled.querySelector('.superui-list-item__body') as Element, '--color-text-disabled')).toBe('var(--superui-card-theme-text-disabled)');
  });

  it('lets a row with colors of its own keep them', () => {
    render(<Card colors={colors}><CardBody><List><ListItem endEnhancer="$1"><ListItemLabel description="Detail">Name</ListItemLabel></ListItem></List></CardBody></Card>);
    for (const text of ['Name', 'Detail', '$1']) expect(resolve(screen.getByText(text), 'color')).toBe('inherit');
    expect(resolve(screen.getByText('Name').closest('li') as Element, 'color')).toBe('');
  });

  it('keeps buttons and the ring of the focus in sight in a row with colors of its own', () => {
    render(
      <Card colors={colors}>
        <CardBody>
          <List>
            <ListHeading heading="Costs" endEnhancer={<Button kind="tertiary">All</Button>} />
            <ListItem endEnhancer={<Button>Pay</Button>}><Button kind="tertiary">Skip</Button></ListItem>
            <ListItem onClick={() => {}}>Rent</ListItem>
            <ListItem><Button isSelected>Chosen</Button></ListItem>
          </List>
          <Button>Below</Button>
        </CardBody>
      </Card>
    );
    const edge = 'var(--superui-own-background)';
    for (const name of ['All', 'Skip']) expect(resolve(button(name), '--color-action-ghost-text')).toBe(words);
    expect(resolve(button('Pay'), 'box-shadow')).toContain(edge);
    expect(resolve(button('Below'), 'box-shadow')).not.toContain(edge);
    expect(resolve(button('Chosen'), 'box-shadow')).not.toContain(edge);
    for (const name of ['All', 'Skip', 'Pay']) expect(resolve(button(name), 'box-shadow', ['focus-visible'])).toContain(edge);
    expect(resolve(document.querySelector('.superui-list-item__action') as Element, 'box-shadow', ['focus-visible'])).toContain(edge);
  });

  it('gives a box in a row the colors of the theme only when it has a background', () => {
    render(
      <Card colors={colors}>
        <CardBody>
          <List>
            <ListHeading heading={<Box>Head</Box>} />
            <ListItem endEnhancer={<Box background="color-background-muted">End</Box>}><ListItemLabel description={<Box>Detail</Box>}><Box>Name</Box></ListItemLabel></ListItem>
          </List>
        </CardBody>
      </Card>
    );
    for (const text of ['Head', 'Detail', 'Name']) expect(resolve(screen.getByText(text), 'color')).toBe('');
    expect(resolve(screen.getByText('End'), 'color')).toBe('var(--superui-card-box-words, inherit)');
    expect(resolve(screen.getByText('End'), '--superui-card-box-words')).toBe('var(--superui-card-theme-text)');
  });

  it('gives a box with a background deeper in a row the colors of the theme, up to anything with a color of its own', () => {
    const filled = 'color-background-muted';
    render(
      <Card colors={colors}>
        <CardBody>
          <List>
            <ListItem><Box data-testid="outer"><Box><Box background={filled}>Deep</Box></Box></Box></ListItem>
            <ListItem><Paragraph>Text <Box as="span" background={filled}>In a text</Box></Paragraph></ListItem>
            <li><Box background={filled}>Plain row</Box></li>
            <ListItem><Box><Box color="color-text-inverse"><Box background={filled}>In a color</Box></Box></Box></ListItem>
            <ListItem><Card data-testid="inner"><CardBody><Box background={filled}>In a card</Box></CardBody></Card></ListItem>
          </List>
          <Box background={filled}>In the body</Box>
        </CardBody>
      </Card>
    );
    const name = '--superui-card-box-words';
    /** What comes down to the box, from the closest element that says something. */
    const getWords = (text: string) => {
      for (let one: Element | null = screen.getByText(text); one; one = one.parentElement) {
        const value = resolve(one, name);
        if (value) return value;
      }
      return '';
    };
    const theme = 'var(--superui-card-theme-text)';
    for (const text of ['Deep', 'In a text', 'Plain row']) {
      expect(resolve(screen.getByText(text), 'color')).toBe(`var(${name}, inherit)`);
      expect(getWords(text)).toBe(theme);
    }
    for (const text of ['In a color', 'In a card']) expect(getWords(text)).toBe('initial');
    expect(getWords('In the body')).toBe('');

    // Without any weight, so a color that an app gives the box with a class wins.
    expect(readSource('Card/Card.css')).toMatch(/^:where\(\.superui-card__own-colors \.superui-box--filled[^{]*\) \{\n {2}color:/m);
  });

  it('leaves words on a picture alone', () => {
    const { container } = render(
      <Card colors={colors}>
        <CardMedia><img src="/a.jpg" alt="" /><Paragraph>On a picture</Paragraph></CardMedia>
        <CardMedia src="/b.jpg" alt="" action={<Button kind="tertiary">Save</Button>} />
      </Card>
    );
    expect(container.querySelector('.superui-card__own-colors')).toBeNull();
  });

  it('keeps them away from everything deeper, which can have a background of its own', () => {
    render(
      <Card colors={colors}>
        <CardBody>
          <section aria-label="Yours">
            <Card>
              <CardHeader eyebrow="Inner line" heading="Inner" onClose={() => {}} />
              <CardBody><Paragraph>Inner text <Link href="#x">Inner link</Link></Paragraph></CardBody>
              <CardFooter><Button>Inner pay</Button></CardFooter>
            </Card>
          </section>
          <Paragraph>Outer text <Code>code</Code></Paragraph>
        </CardBody>
      </Card>
    );
    const theme = 'var(--superui-card-theme-text)';
    expect(resolve(screen.getByText('code'), '--color-text-default')).toBe(theme);
    expect(resolve(screen.getByText('code').parentElement?.parentElement as Element, '--superui-card-theme-text')).toBe('var(--color-text-default)');
    for (const element of screen.getByRole('region').querySelectorAll('*')) {
      expect(element).not.toHaveClass('superui-card__own-colors');
      for (const token of ['--color-text-default', '--color-text-subtle', '--color-border-focus', '--link-color', '--color-action-ghost-text', '--color-action-primary', '--skeleton-bg']) {
        expect(resolve(element, token)).not.toMatch(/--superui-(own|card-words)/);
      }
    }
  });

  it('sets no color of the theme where everything inside would inherit it', () => {
    render(
      <Card colors={colors}>
        <CardHeader heading="Heading" />
        <CardBody>Body</CardBody>
        <CardFooter><Button>Pay</Button></CardFooter>
      </Card>
    );
    const own = [getCard('Heading'), ...document.querySelectorAll('.superui-card__own-colors')];
    expect(own).toHaveLength(5);
    for (const element of own) {
      for (const token of ['--color-text-default', '--color-border-focus', '--card-border-selected', '--skeleton-bg', '--color-action-primary', '--link-color']) {
        expect(resolve(element, token)).toBe('');
      }
    }
  });

  it('gives the shapes of a loading card the color of the words', () => {
    render(<Card colors={colors} isLoading><CardHeader heading /><CardBody /><CardFooter /></Card>);
    const parts = document.querySelectorAll('.superui-card__own-colors');
    expect(parts).toHaveLength(3);
    for (const part of parts) expect(resolve(part, '--skeleton-bg')).toContain(own);
  });

  it('draws the lines for focus and selected inside the card, where they show on any page', () => {
    render(<Card colors={colors} clickable onClick={() => {}} isSelected><CardHeader heading="Own" /></Card>);
    expect(resolve(getCard('Own'), '--superui-card-line-gap')).toBe('var(--spacing-component-xsmall)');
    expect(resolve(getCard('Own'), '--superui-card-line-focus')).toBe(own);
    expect(resolve(getCard('Own'), '--superui-card-line-selected')).toBe(own);
    expect(resolve(getCard('Own'), 'inset', [], '::after')).toContain('var(--superui-card-line-gap)');
    expect(resolve(getCard('Own'), '--superui-card-edge-selected')).toBe('transparent');
  });

  it('puts the background of the card on both sides of those lines, so they show on a picture', () => {
    render(<Card colors={colors} clickable onClick={() => {}} isSelected><CardHeader heading="Own" /></Card>);
    expect(resolve(getCard('Own'), '--superui-card-line-sides')).toBe('var(--superui-own-background)');
    expect(resolve(getCard('Own'), 'box-shadow', [], '::after')).toContain('var(--superui-card-line-sides)');
    expect(resolve(button('Own'), 'box-shadow', ['focus-visible'], '::after')).toContain('var(--superui-card-line-sides)');
  });

  it('has white words on a picture, so the colors do nothing there', () => {
    render(<Card colors={colors} backgroundImage="/a.jpg"><CardHeader heading="Picture" /></Card>);
    expect(getCard('Picture')).not.toHaveClass('superui-card--own-colors');
  });
});
