import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { AppShell } from './AppShell';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolverFor = (isPhone: boolean) =>
  createStyleResolver(['AppShell/AppShell.css'], { queries: { '(width < 768px)': isPhone } });

describe('AppShell styles', () => {
  it('hides the sidebar on a narrow screen only', () => {
    render(<AppShell sidebar="Menu">Page</AppShell>);
    const sidebar = screen.getByRole('complementary');
    expect(resolverFor(true)(sidebar, 'display')).toBe('none');
    expect(resolverFor(false)(sidebar, 'display')).toBe('');
  });
});
