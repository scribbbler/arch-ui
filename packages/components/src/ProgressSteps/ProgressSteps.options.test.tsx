import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { ProgressSteps } from './ProgressSteps';

const steps = [
  { label: 'Clay' },
  { label: 'Glaze', hasError: true, description: 'Pick a color' },
  { label: 'Note', isOptional: true, icon: <svg data-testid="pen" />, content: <button type="button">Skip</button> },
  { label: 'Payment', icon: <svg data-testid="card" />, content: <button type="button">Pay</button> },
];
const items = () => screen.getAllByRole('listitem');

afterEach(() => { vi.restoreAllMocks(); });

describe('ProgressSteps options', () => {
  it('says each step in words', () => {
    render(<ProgressSteps steps={steps} currentStep={2} orientation="vertical" />);
    expect(items()[0]).toHaveTextContent('Clay, Done');
    expect(items()[1]).toHaveTextContent('Glaze, Has a problem');
    expect(items()[2]).toHaveTextContent('Step 3 of 4: NoteOptional');
    expect(items()[3]).not.toHaveTextContent('Step');
  });

  it('shows icons, a check mark for what is done, and a mark for a problem', () => {
    const { rerender } = render(<ProgressSteps steps={steps} currentStep={2} orientation="vertical" />);
    expect(screen.getByTestId('pen')).toBeInTheDocument();
    expect(items()[1].querySelector('.superui-progress-steps__circle')).toHaveTextContent('!');
    rerender(<ProgressSteps steps={steps} currentStep={4} orientation="vertical" />);
    expect(screen.queryByTestId('pen')).toBeNull();
    expect(items()[2].querySelector('.superui-progress-steps__check')).not.toBeNull();
  });

  it('shows only the content of the current step', async () => {
    const { container, rerender } = render(<ProgressSteps steps={steps} currentStep={2} orientation="vertical" />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Skip']);
    expect(await axe(container)).toHaveNoViolations();
    rerender(<ProgressSteps steps={steps} currentStep={3} orientation="vertical" />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Pay']);
  });

  it('warns about content across the page', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<ProgressSteps steps={steps} currentStep={2} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('can use dots and other words, also on a server', () => {
    const html = renderToString(
      <ProgressSteps steps={steps} currentStep={2} orientation="vertical" marker="dot" labels={{ position: (a, b) => `Schritt ${a} von ${b}`, optional: 'Freiwillig' }} />
    );
    expect(html).toContain('superui-progress-steps--dots');
    expect(html).toContain('Schritt 3 von 4');
    expect(html).toContain('Freiwillig');
    expect(html).not.toContain('<svg');
  });
});
