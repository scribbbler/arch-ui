import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import {
  List,
  ListItem,
  ListItemLabel,
  DescriptionList,
  DescriptionTerm,
  DescriptionDetail,
} from './List';
import { createStyleResolver } from '../test-utils/cascade';

/* ─── List variants ──────────────────────────────────────────────────────────── */

describe('List — variants', () => {
  it('renders as <ul> for bullet variant (default)', () => {
    const { container } = render(
      <List>
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.querySelector('ul')).toBeInTheDocument();
  });

  it('applies superui-list--bullet class for bullet variant', () => {
    const { container } = render(
      <List variant="bullet">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.firstChild).toHaveClass('superui-list--bullet');
  });

  it('renders as <ol> for number variant', () => {
    const { container } = render(
      <List variant="number">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.querySelector('ol')).toBeInTheDocument();
  });

  it('applies superui-list--number class for number variant', () => {
    const { container } = render(
      <List variant="number">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.firstChild).toHaveClass('superui-list--number');
  });

  it('renders as <ul> for none variant', () => {
    const { container } = render(
      <List variant="none">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.querySelector('ul')).toBeInTheDocument();
  });

  it('applies superui-list--none class for none variant', () => {
    const { container } = render(
      <List variant="none">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.firstChild).toHaveClass('superui-list--none');
  });

  it('overrides element with as="ol" even for bullet variant', () => {
    const { container } = render(
      <List variant="bullet" as="ol">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.querySelector('ol')).toBeInTheDocument();
  });

  it('overrides element with as="ul" even for number variant', () => {
    const { container } = render(
      <List variant="number" as="ul">
        <ListItem>Item</ListItem>
      </List>
    );
    expect(container.querySelector('ul')).toBeInTheDocument();
  });
});

/* ─── ListItem ───────────────────────────────────────────────────────────────── */

describe('ListItem', () => {
  it('renders as <li>', () => {
    const { container } = render(
      <List>
        <ListItem>Hello</ListItem>
      </List>
    );
    expect(container.querySelector('li')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(
      <List>
        <ListItem>Hello world</ListItem>
      </List>
    );
    expect(screen.getByText('Hello world')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <List>
        <ListItem className="custom">Item</ListItem>
      </List>
    );
    expect(container.querySelector('li')).toHaveClass('custom');
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLLIElement>();
    render(
      <List>
        <ListItem ref={ref}>Item</ListItem>
      </List>
    );
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('LI');
  });
});

/* ─── Spacing token ──────────────────────────────────────────────────────────── */

describe('List — spacing', () => {
  it('does not set a CSS custom property for spacing (spacing prop not yet implemented)', () => {
    const { container } = render(
      <List>
        <ListItem>Item</ListItem>
      </List>
    );
    const list = container.firstChild as HTMLElement;
    expect(list.style.getPropertyValue('--superui-list-spacing')).toBe('');
  });
});

/* ─── DescriptionList ────────────────────────────────────────────────────────── */

describe('DescriptionList', () => {
  it('renders as <dl>', () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Term</DescriptionTerm>
        <DescriptionDetail>Detail</DescriptionDetail>
      </DescriptionList>
    );
    expect(container.querySelector('dl')).toBeInTheDocument();
  });

  it('renders DescriptionTerm as <dt>', () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Author</DescriptionTerm>
        <DescriptionDetail>Jane</DescriptionDetail>
      </DescriptionList>
    );
    expect(container.querySelector('dt')).toBeInTheDocument();
  });

  it('renders DescriptionDetail as <dd>', () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Author</DescriptionTerm>
        <DescriptionDetail>Jane</DescriptionDetail>
      </DescriptionList>
    );
    expect(container.querySelector('dd')).toBeInTheDocument();
  });

  it('renders term and detail text', () => {
    render(
      <DescriptionList>
        <DescriptionTerm>Version</DescriptionTerm>
        <DescriptionDetail>1.0.0</DescriptionDetail>
      </DescriptionList>
    );
    expect(screen.getByText('Version')).toBeInTheDocument();
    expect(screen.getByText('1.0.0')).toBeInTheDocument();
  });

  it('applies superui-description-list class', () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>T</DescriptionTerm>
        <DescriptionDetail>D</DescriptionDetail>
      </DescriptionList>
    );
    expect(container.firstChild).toHaveClass('superui-description-list');
  });

  it('DescriptionList forwards ref', () => {
    const ref = React.createRef<HTMLDListElement>();
    render(
      <DescriptionList ref={ref}>
        <DescriptionTerm>T</DescriptionTerm>
        <DescriptionDetail>D</DescriptionDetail>
      </DescriptionList>
    );
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DL');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('List — accessibility', () => {
  it('passes axe for bullet list', async () => {
    const { container } = render(
      <List variant="bullet">
        <ListItem>Item one</ListItem>
        <ListItem>Item two</ListItem>
      </List>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for number list', async () => {
    const { container } = render(
      <List variant="number">
        <ListItem>First</ListItem>
        <ListItem>Second</ListItem>
      </List>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for none list', async () => {
    const { container } = render(
      <List variant="none">
        <ListItem>Item</ListItem>
      </List>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for DescriptionList', async () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Key</DescriptionTerm>
        <DescriptionDetail>Value</DescriptionDetail>
      </DescriptionList>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Artwork ────────────────────────────────────────────────────────────────── */

describe('ListItem — artwork', () => {
  const getArtworkWidth = (artworkSize: 'small' | 'medium' | 'large', svg: React.ReactNode) => {
    const { container } = render(
      <List>
        <ListItem artwork={svg} artworkSize={artworkSize}>
          Item
        </ListItem>
      </List>
    );
    const element = container.querySelector('svg');
    if (!element) throw new Error('No SVG');
    const getStyle = createStyleResolver(['List/List.css']);
    return getStyle(element, 'inline-size') || getStyle(element, 'width');
  };

  it.each([
    ['small', 'var(--size-icon-small)'],
    ['medium', 'var(--size-icon-large)'],
    ['large', 'var(--size-media-small)'],
  ] as const)('sizes a %s SVG that has no width', (size, expected) => {
    expect(getArtworkWidth(size, <svg viewBox="0 0 24 24" />)).toBe(expected);
  });

  it('also sizes an icon that has its own size', () => {
    expect(getArtworkWidth('small', <svg viewBox="0 0 24 24" width="24" height="24" />)).toBe('var(--size-icon-small)');
  });
});

/* ─── Interactive items ──────────────────────────────────────────────────────── */

describe('ListItem — interactive', () => {
  const renderItem = () => {
    const onClick = vi.fn();
    const ref = React.createRef<HTMLLIElement>();
    const { container } = render(
      <List>
        <ListItem ref={ref} onClick={onClick} endEnhancer="3m ago">
          <ListItemLabel description="Engineer">Jane Doe</ListItemLabel>
        </ListItem>
      </List>
    );
    return { container, onClick, ref };
  };

  it('stays a list item and holds a button named by its content', () => {
    const { ref } = renderItem();
    expect(screen.getByRole('listitem')).toBe(ref.current);
    const button = screen.getByRole('button', { name: /Jane Doe.*Engineer/ });
    expect(screen.getByRole('listitem')).toContainElement(button);
  });

  it.each(['{Enter}', ' '])('calls onClick once with "%s"', async (key) => {
    const user = userEvent.setup();
    const { onClick } = renderItem();
    await user.tab();
    await user.keyboard(key);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('calls onClick once for a click on the content or the end', async () => {
    const user = userEvent.setup();
    const { onClick } = renderItem();
    await user.click(screen.getByText('Jane Doe'));
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.click(screen.getByText('3m ago'));
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('shows a focus ring on the button', () => {
    renderItem();
    const getStyle = createStyleResolver(['List/List.css']);
    expect(getStyle(screen.getByRole('button'), 'outline', ['focus-visible'])).toContain(
      'var(--color-border-focus)'
    );
  });

  it('adds no button without onClick', () => {
    render(
      <List>
        <ListItem>Item</ListItem>
      </List>
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('passes axe', async () => {
    const { container } = renderItem();
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Names and other attributes ─────────────────────────────────────────────── */

describe('List — attributes', () => {
  it('can have a name, an id and other attributes', () => {
    render(
      <>
        <List aria-label="Files" id="files" data-list="1"><ListItem>Report</ListItem></List>
        <DescriptionList aria-label="Size"><DescriptionTerm>Height</DescriptionTerm></DescriptionList>
      </>
    );
    const list = screen.getByRole('list', { name: 'Files' });
    expect(list).toHaveAttribute('id', 'files');
    expect(list).toHaveAttribute('data-list', '1');
    expect(screen.getByText('Height').parentElement).toHaveAttribute('aria-label', 'Size');
  });

  it('stays busy when the app says so', () => {
    render(<List aria-busy><ListItem>Report</ListItem></List>);
    expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
  });
});

/* ─── A row that arrives ─────────────────────────────────────────────────────── */

describe('ListItem — isLoading', () => {
  it('goes from loading to loaded and back, in the same place', () => {
    const row = (isLoading: boolean) => <List><ListItem isLoading={isLoading}>Report</ListItem></List>;
    const { rerender } = render(row(true));
    expect(screen.getByText('Loading')).toBeInTheDocument();
    rerender(row(false));
    expect(screen.getByText('Report')).toBeInTheDocument();
    rerender(row(true));
    expect(screen.queryByText('Report')).not.toBeInTheDocument();
  });
});
