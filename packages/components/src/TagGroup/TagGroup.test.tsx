import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { TagGroup } from './TagGroup';

const sampleTags = [
  { id: '1', label: 'React' },
  { id: '2', label: 'TypeScript' },
  { id: '3', label: 'Vitest' },
];

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('TagGroup — smoke', () => {
  it('renders without crashing', () => {
    render(<TagGroup tags={sampleTags} />);
    expect(screen.getByRole('group')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('TagGroup — rendering', () => {
  it('renders all tag labels', () => {
    render(<TagGroup tags={sampleTags} />);
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Vitest')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    render(<TagGroup tags={sampleTags} className="my-group" />);
    expect(screen.getByRole('group')).toHaveClass('superui-tag-group', 'my-group');
  });

  it('renders the add button when onAdd is provided', () => {
    render(<TagGroup tags={sampleTags} onAdd={() => {}} />);
    expect(screen.getByText('Add')).toBeInTheDocument();
  });

  it('renders custom add label', () => {
    render(<TagGroup tags={sampleTags} onAdd={() => {}} addLabel="Add tag" />);
    expect(screen.getByText('Add tag')).toBeInTheDocument();
  });

  it('does not render add button when onAdd is not provided', () => {
    render(<TagGroup tags={sampleTags} />);
    expect(screen.queryByText('Add')).not.toBeInTheDocument();
  });
});

/* ─── Interactivity ─────────────────────────────────────────────────────────── */

describe('TagGroup — interactivity', () => {
  it('fires onAdd when the add button is clicked', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TagGroup tags={sampleTags} onAdd={onAdd} />);
    await user.click(screen.getByText('Add'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

describe('TagGroup — keyboard', () => {
  it('reaches every remove button and the add button, and presses them', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onAdd = vi.fn();
    render(<TagGroup tags={sampleTags} onRemove={onRemove} onAdd={onAdd} />);
    for (const key of ['{Enter}', ' ', '{Enter}', ' ']) {
      await user.tab();
      await user.keyboard(key);
    }
    expect(onRemove.mock.calls).toEqual([['1'], ['2'], ['3']]);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

/* ─── Disabled ──────────────────────────────────────────────────────────────── */

describe('TagGroup — disabled', () => {
  it('applies disabled class when disabled=true', () => {
    render(<TagGroup tags={sampleTags} disabled />);
    expect(screen.getByRole('group')).toHaveClass('superui-tag-group--disabled');
  });

  it('sets aria-disabled on the group', () => {
    render(<TagGroup tags={sampleTags} disabled />);
    expect(screen.getByRole('group')).toHaveAttribute('aria-disabled', 'true');
  });

  it('disables the add button when disabled=true', () => {
    render(<TagGroup tags={sampleTags} onAdd={() => {}} disabled />);
    expect(screen.getByText('Add').closest('button')).toBeDisabled();
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('TagGroup — a11y', () => {
  it('has role="group" with aria-label', () => {
    render(<TagGroup tags={sampleTags} />);
    const group = screen.getByRole('group');
    expect(group).toHaveAttribute('aria-label', 'Tag group');
  });
});

/* ─── forwardRef ────────────────────────────────────────────────────────────── */

describe('TagGroup — forwardRef', () => {
  it('forwards ref to the root element', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TagGroup ref={ref} tags={sampleTags} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});

/* ─── Styles ─────────────────────────────────────────────────────────────────── */

describe('TagGroup — styles', () => {
  it('makes the add button as tall as the tags, without a fill', () => {
    const resolveStyle = createStyleResolver(['Button/Button.css', 'TagGroup/TagGroup.css']);
    render(<TagGroup tags={sampleTags} onAdd={() => undefined} disabled />);
    const add = screen.getByRole('button', { name: 'Add' });
    expect(resolveStyle(add, 'min-block-size')).toBe('var(--tag-height-small)');
    expect(resolveStyle(add, 'background')).toBe('none');
  });
});

describe('TagGroup — size', () => {
  it.each(['xsmall', 'small', 'medium', 'large'] as const)('has an add button as high as %s tags', (size) => {
    const resolve = createStyleResolver(['Button/Button.css', 'Tag/Tag.css', 'TagGroup/TagGroup.css']);
    render(<TagGroup tags={sampleTags} size={size} onAdd={vi.fn()} />);
    expect(resolve(screen.getByText('React').closest('.superui-tag') as Element, 'height')).toBe(`var(--tag-height-${size})`);
    expect(resolve(screen.getByRole('button', { name: 'Add' }), 'min-block-size')).toBe(`var(--tag-height-${size})`);
  });
});
