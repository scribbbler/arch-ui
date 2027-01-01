import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Divider } from './Divider';

describe('Divider options', () => {
  it('can be thick', () => {
    render(<><Divider /><Divider weight="thick" /><Divider weight="thick" label="Older" /></>);
    expect(screen.getAllByRole('separator').map((e) => e.classList.contains('superui-divider--module'))).toEqual([false, true, true]);
  });

  it('can be hidden from screen readers, but not its words', async () => {
    const { container } = render(<><Divider isDecorative /><Divider isDecorative label="Older" /></>);
    expect(screen.queryByRole('separator')).toBeNull();
    expect(screen.getByText('Older')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
