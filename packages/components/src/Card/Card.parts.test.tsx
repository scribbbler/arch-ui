import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { AppProvider } from '../AppProvider';
import { Button } from '../Button';
import { SkeletonGroup } from '../Skeleton';
import { Card, CardBody, CardFeed, CardFooter, CardHeader, CardMedia } from './index';

const Badge = () => <svg data-testid="badge" viewBox="0 0 48 48"><rect width="48" height="48" /></svg>;
const card = (container: HTMLElement) => container.querySelector('.superui-card') as HTMLElement;

describe('CardHeader', () => {
  it('always shows its layers in the same order', () => {
    const { container } = render(
      <Card>
        <CardHeader illustration={<Badge />} paragraph="Paragraph" amount="$40" heading="Heading" logo={<img src="/l.svg" alt="Logo" />} eyebrow="Small line" />
      </Card>
    );
    const order = ['Small line', 'Heading', '$40', 'Paragraph'].map((text) => container.innerHTML.indexOf(text));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    const logo = screen.getByAltText('Logo');
    expect(logo.compareDocumentPosition(screen.getByText('Heading'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByText('Paragraph').compareDocumentPosition(screen.getByTestId('badge'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('leaves nothing behind for a layer that is not there', () => {
    const { container } = render(<Card><CardHeader heading="Heading" paragraph="" eyebrow={false} amount={null} /></Card>);
    expect(container.querySelector('.superui-card__text')?.children).toHaveLength(1);
    expect(container.querySelector('.superui-card__first-line, .superui-card__illustration')).toBeNull();
  });

  it('hides a badge from screen readers, unless it has a name', () => {
    const { rerender } = render(<Card><CardHeader heading="A" illustration={<Badge />} /></Card>);
    expect(screen.getByTestId('badge').closest('[aria-hidden]')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Card><CardHeader heading="A" illustration={<img src="/b.svg" alt="Gold member" />} /></Card>);
    expect(screen.getByRole('img', { name: 'Gold member' })).toBeInTheDocument();
  });

  it('limits the lines but never cuts an amount, and each limit can be changed or turned off', () => {
    const lines = (text: string) => screen.getByText(text).style.getPropertyValue('--superui-card-lines');
    const all = { eyebrow: 'E', heading: 'H', amount: 'A', paragraph: 'P' };
    const { rerender } = render(<Card><CardHeader {...all} /></Card>);
    expect(['E', 'H', 'A', 'P'].map(lines)).toEqual(['1', '4', '', '']);
    rerender(<Card><CardHeader {...all} maxLines={{ eyebrow: 2, heading: false, amount: 1, paragraph: 3 }} /></Card>);
    expect(['E', 'H', 'A', 'P'].map(lines)).toEqual(['2', '', '1', '3']);
    expect(screen.getByText('H')).not.toHaveClass('superui-card__clamp');
  });

  it('has a close button that says which card it closes', async () => {
    const onClose = vi.fn();
    const { rerender } = render(<Card><CardHeader heading="Books are due" onClose={onClose} /></Card>);
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveAccessibleDescription('Books are due');
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledOnce();
    rerender(<AppProvider locale={{ card: { close: 'Schließen' } }}><Card><CardHeader heading="A" onClose={onClose} /></Card></AppProvider>);
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
    rerender(<AppProvider locale={{ card: { close: 'Schließen' } }}><Card><CardHeader heading="A" onClose={onClose} labels={{ close: 'Hide' }} /></Card></AppProvider>);
    expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument();
  });
});

describe('Pressing the whole card', () => {
  it('puts the link in the heading, so it is heard once', () => {
    render(<Card clickable href="/walks"><CardHeader eyebrow="Weekend" heading="A walk" paragraph="Eight kilometers" /></Card>);
    const link = within(screen.getByRole('heading', { level: 3, name: 'A walk' })).getByRole('link', { name: 'A walk' });
    expect(link).toHaveAttribute('href', '/walks');
    expect(link).not.toHaveAttribute('aria-labelledby');
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('finds the header in a fragment too', () => {
    render(<Card clickable onClick={() => {}}><><CardMedia src="/a.jpg" alt="" /><CardHeader heading="A walk" level={2} /></></Card>);
    expect(within(screen.getByRole('heading', { level: 2 })).getByRole('button', { name: 'A walk' })).toBeInTheDocument();
  });

  it('puts nothing into the link or the button that may not be there', () => {
    const { container } = render(
      <Card clickable onClick={() => {}}>
        <CardHeader><h4>My own title</h4></CardHeader>
        <CardFooter><Button>Save</Button></CardFooter>
      </Card>
    );
    expect(container.querySelector('button :is(h4, button), a :is(a, button)')).toBeNull();
    expect(screen.getByRole('heading', { level: 4, name: 'My own title' })).toBeInTheDocument();
  });

  it('keeps every other button apart', async () => {
    const onCard = vi.fn(), onSave = vi.fn(), onClose = vi.fn(), onHeart = vi.fn(), onPlay = vi.fn();
    render(
      <Card clickable onClick={onCard}>
        <CardMedia src="/a.jpg" alt="The lake" onPlay={onPlay} action={<button onClick={onHeart}>Heart</button>} />
        <CardHeader heading="A walk" onClose={onClose} />
        <CardFooter><Button onClick={onSave}>Save</Button></CardFooter>
      </Card>
    );
    for (const [name, handler] of [['Save', onSave], ['Close', onClose], ['Heart', onHeart], ['Play video: The lake', onPlay]] as const) {
      await userEvent.click(screen.getByRole('button', { name }));
      expect(handler).toHaveBeenCalledOnce();
    }
    expect(onCard).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'A walk' }));
    expect(onCard).toHaveBeenCalledOnce();
  });

  it('says whether it is selected', () => {
    const header = <CardHeader heading="Quiet room" />;
    const { rerender, container } = render(<Card clickable onClick={() => {}} isSelected>{header}</Card>);
    expect(screen.getByRole('button', { name: 'Quiet room', pressed: true })).toBeInTheDocument();
    expect(card(container)).toHaveClass('superui-card--selected');
    rerender(<Card clickable onClick={() => {}} isSelected={false}>{header}</Card>);
    expect(screen.getByRole('button', { name: 'Quiet room', pressed: false })).toBeInTheDocument();
    rerender(<Card clickable onClick={() => {}}>{header}</Card>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
    rerender(<Card clickable href="/a" isSelected>{header}</Card>);
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'true');
  });
});

describe('Parts that are empty', () => {
  it('take no space', () => {
    const { container } = render(<Card><CardMedia /><CardHeader heading="A" /><CardBody>{null}</CardBody><CardFooter>{false}</CardFooter></Card>);
    expect(card(container).children).toHaveLength(1);
  });
});

describe('CardBody', () => {
  it('can run to the edges of the card', () => {
    render(<Card><CardBody hasPadding={false}>Rows</CardBody></Card>);
    expect(screen.getByText('Rows')).toHaveClass('superui-card__body--no-padding');
  });
});

describe('CardMedia', () => {
  it('takes a height, an inset and any content', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Card><CardMedia ref={ref} size="small" isInset className="mine"><div>Map</div></CardMedia></Card>);
    expect(ref.current).toHaveClass('superui-card__media--small', 'superui-card__media--inset', 'mine');
    expect(ref.current).toHaveTextContent('Map');
  });

  it('gives the picture to the ref', () => {
    const ref = React.createRef<HTMLImageElement>();
    render(<Card><CardMedia ref={ref} src="/a.jpg" alt="A lake" /></Card>);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'A lake' }));
  });

  it('names the play button after the picture', () => {
    const { rerender } = render(<Card><CardMedia src="/a.jpg" alt="How to fold a boat" onPlay={() => {}} /></Card>);
    expect(screen.getByRole('button', { name: 'Play video: How to fold a boat' })).toBeInTheDocument();
    rerender(<Card><CardMedia src="/a.jpg" alt="" onPlay={() => {}} labels={{ play: () => 'Abspielen' }} /></Card>);
    expect(screen.getByRole('button', { name: 'Abspielen' })).toBeInTheDocument();
  });
});

describe('Loading', () => {
  const parts = (
    <>
      <CardMedia src="/a.jpg" alt="A lake" onPlay={() => {}} action={<button>Heart</button>} />
      <CardHeader eyebrow heading amount paragraph="Text" illustration onClose={() => {}} />
      <CardBody><p>Content</p></CardBody>
      <CardFooter><Button>Save</Button></CardFooter>
    </>
  );

  it('shows a shape for every part, and nothing to press', () => {
    const { container } = render(<Card clickable href="/a" isSelected isLoading>{parts}</Card>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('heading')).toBeNull();
    expect(container).toHaveTextContent(/^\s*Loading\s*$/);
    for (const part of ['media', 'eyebrow', 'heading', 'amount', 'paragraph', 'illustration', 'body', 'footer']) {
      expect(container.querySelector(`.superui-card__${part} .superui-skeleton, .superui-card__${part}.superui-skeleton`), part).not.toBeNull();
    }
    expect(card(container)).toHaveAttribute('aria-busy', 'true');
    expect(card(container)).not.toHaveClass('superui-card--selected');
  });

  it('takes a shape of your own for the content', () => {
    render(<Card isLoading><CardBody placeholder={<i data-testid="mine" />}>Content</CardBody></Card>);
    expect(screen.getByTestId('mine')).toBeInTheDocument();
    expect(screen.queryByText('Content')).toBeNull();
  });

  it('says it once, also for a feed or a group', async () => {
    vi.useFakeTimers();
    const words = () => screen.queryAllByText('Loading').length;
    const { rerender, unmount } = render(<Card isLoading>{parts}</Card>);
    expect(words()).toBe(1);
    rerender(<CardFeed label="Week" isLoading><Card>{parts}</Card><Card isLoading>{parts}</Card></CardFeed>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(words()).toBe(1);
    unmount();
    render(<SkeletonGroup><Card isLoading>{parts}</Card></SkeletonGroup>);
    expect(words()).toBe(1);
    act(() => vi.runAllTimers());
    vi.useRealTimers();
  });
});

describe('CardFeed', () => {
  it('is a list of cards with a name', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardFeed ref={ref} label="Your week" className="mine">{[1, 2].map((n) => <Card key={n}><CardHeader heading={`Day ${n}`} /></Card>)}{null}</CardFeed>);
    expect(within(screen.getByRole('list', { name: 'Your week' })).getAllByRole('listitem')).toHaveLength(2);
    expect(ref.current).toHaveClass('superui-card-feed', 'mine');
  });

  it('makes one item for each card, also in a fragment', () => {
    render(<CardFeed label="Week"><Card><CardHeader heading="A" /></Card><><Card><CardHeader heading="B" /></Card>{[1, 2].map((n) => <Card key={n}><CardHeader heading={`C${n}`} /></Card>)}</></CardFeed>);
    const items = screen.getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['A', 'B', 'C1', 'C2']);
  });
});

describe('Parts without content', () => {
  it('take no space, also with several children that show nothing', () => {
    const { container } = render(<Card><CardHeader heading="A" /><CardBody>{false}{null}</CardBody><CardFooter>{false}{''}<>{null}</></CardFooter></Card>);
    expect(card(container).children).toHaveLength(1);
  });

  it('warn about a button on a picture that is not there', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(<Card><CardMedia action={<button>Heart</button>} /></Card>);
    expect(card(container)).toBeEmptyDOMElement();
    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('CardMedia'));
    warn.mockClear();
    render(<Card><CardMedia src="/a.jpg" alt="" action={<button>Heart</button>} /><CardMedia /></Card>);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe('All parts together', () => {
  const ui = (
    <CardFeed label="Week">
      <Card clickable href="/a" isSelected>
        <CardMedia src="/a.jpg" alt="A lake" onPlay={() => {}} action={<Button aria-label="Save" shape="circle">+</Button>} />
        <CardHeader eyebrow="Small line" eyebrowIcon={<Badge />} logo={<img src="/l.svg" alt="Logo" />} heading="Heading" amount="$40" paragraph="Text" illustration={<Badge />} onClose={() => {}} />
        <CardBody>Content</CardBody>
        <CardFooter align="full"><Button>Open</Button></CardFooter>
      </Card>
      <Card backgroundImage="/a.jpg" clickable onClick={() => {}}><CardHeader heading="On a picture" illustration={<Badge />} /></Card>
      <Card isLoading><CardHeader heading illustration /></Card>
    </CardFeed>
  );

  it('pass axe', async () => {
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('render on a server', () => {
    expect(renderToString(ui)).toContain('superui-card__press');
  });
});
